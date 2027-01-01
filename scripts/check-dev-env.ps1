<#
.SYNOPSIS
  개발 PC 상태 점검. 설치, 로그인, 설정 변경, fetch, pull, push를 하지 않고 프로젝트 파일도 바꾸지 않는다.
.DESCRIPTION
  기본 실행은 개발 도구 버전, JDK, Git 사용자 설정, 디스크 여유를 본다.
  -RepoRoot 를 주면 그 폴더 아래 저장소의 커밋 안 한 변경과 안 올린 커밋을 센다.
  git status는 저장소에 설정된 필터를 실행할 수 있으니 내가 믿는 저장소가 있는 폴더만 준다.
  -GitHost 를 주면 그 서버에 연결되는지만 본다. 프로젝트 접근 권한은 확인하지 않는다.
.EXAMPLE
  powershell -NoProfile -ExecutionPolicy RemoteSigned -File scripts\check-dev-env.ps1
.EXAMPLE
  powershell -NoProfile -ExecutionPolicy RemoteSigned -File scripts\check-dev-env.ps1 -RepoRoot C:\dev -GitHost gitlab.example.com
#>
[CmdletBinding()]
param(
    [string[]]$RepoRoot = @(),
    [string]$GitHost = '',
    [int]$TimeoutSec = 20
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch { }
$env:GIT_OPTIONAL_LOCKS = '0'      # git status가 색인 파일을 새로 쓰지 않게 한다
$env:GIT_TERMINAL_PROMPT = '0'
$env:GIT_NO_LAZY_FETCH = '1'        # 일부만 받은 저장소에서 객체를 새로 내려받지 않게 한다

$results = New-Object System.Collections.Generic.List[object]
function Add-Result([string]$State, [string]$Item, [string]$Detail) {
    $results.Add([pscustomobject]@{ State = $State; Item = $Item; Detail = $Detail })
}

# 프로그램을 띄우고 기다리지 않는다. 결과는 Receive-Tool에서 받는다.
function Start-Tool([string]$Command, [string]$Arguments) {
    $found = Get-Command $Command -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $found) { return $null }
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    if ($found.Source -match '\.(cmd|bat)$') {
        $psi.FileName = $env:ComSpec
        $psi.Arguments = '/d /s /c ""{0}" {1}"' -f $found.Source, $Arguments
    } else {
        $psi.FileName = $found.Source
        $psi.Arguments = $Arguments
    }
    $psi.UseShellExecute = $false
    $psi.CreateNoWindow = $true
    $psi.RedirectStandardInput = $true
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
    $psi.StandardErrorEncoding = [System.Text.Encoding]::UTF8
    try {
        $process = [System.Diagnostics.Process]::Start($psi)
        $process.StandardInput.Close()
        return [pscustomobject]@{
            Process = $process
            Out     = $process.StandardOutput.ReadToEndAsync()
            Err     = $process.StandardError.ReadToEndAsync()
        }
    } catch {
        return [pscustomobject]@{ Process = $null; Out = $null; Err = $null }
    }
}

# Code: 종료 코드. 시간 초과나 실행 실패면 $null.
function Receive-Tool($Handle, [datetime]$Deadline) {
    if (-not $Handle.Process) { return [pscustomobject]@{ Code = $null; Out = ''; Err = '' } }
    $left = [int][Math]::Max(0, ($Deadline - (Get-Date)).TotalMilliseconds)
    if (-not $Handle.Process.WaitForExit($left)) {
        try { $Handle.Process.Kill() } catch { }
        return [pscustomobject]@{ Code = $null; Out = ''; Err = '' }
    }
    $null = [System.Threading.Tasks.Task]::WaitAll(@($Handle.Out, $Handle.Err), 2000)
    $out = ''; $err = ''
    if ($Handle.Out.IsCompleted) { $out = $Handle.Out.Result.Trim() }
    if ($Handle.Err.IsCompleted) { $err = $Handle.Err.Result.Trim() }
    return [pscustomobject]@{ Code = $Handle.Process.ExitCode; Out = $out; Err = $err }
}

function Get-Lines([string]$Text) { return @($Text -split "`r?`n" | Where-Object { $_ -ne '' }) }

# ---------- 1. 개발 도구 ----------
$tools = @(
    @{ Name = 'Git';             Cmd = 'git';    Args = '--version';  Required = $true },
    @{ Name = 'Java (PATH)';     Cmd = 'java';   Args = '-version';   Required = $false },
    @{ Name = 'Node.js';         Cmd = 'node';   Args = '--version';  Required = $false },
    @{ Name = 'npm';             Cmd = 'npm';    Args = '--version';  Required = $false },
    @{ Name = 'Python';          Cmd = 'python'; Args = '--version';  Required = $false },
    @{ Name = 'Docker CLI';      Cmd = 'docker'; Args = '--version';  Required = $false },
    @{ Name = 'MySQL 클라이언트'; Cmd = 'mysql';  Args = '--version';  Required = $false },
    @{ Name = 'Claude Code';     Cmd = 'claude'; Args = '--version';  Required = $false },
    @{ Name = 'Codex CLI';       Cmd = 'codex';  Args = '--version';  Required = $false },
    @{ Name = 'Antigravity CLI'; Cmd = 'agy';    Args = '--version';  Required = $false }
)
foreach ($tool in $tools) { $tool.Handle = Start-Tool $tool.Cmd $tool.Args }
$dockerInfo = Start-Tool 'docker' 'info --format "{{.ServerVersion}}"'
$deadline = (Get-Date).AddSeconds($TimeoutSec)
$javaMajor = 0

foreach ($tool in $tools) {
    if (-not $tool.Handle) {
        if ($tool.Required) { Add-Result '실패' $tool.Name 'PATH에서 찾을 수 없음' }
        else { Add-Result '주의' $tool.Name 'PATH에 없음. 이번 프로젝트에 필요하면 설치' }
        continue
    }
    $answer = Receive-Tool $tool.Handle $deadline
    $line = @(Get-Lines ($answer.Out + "`n" + $answer.Err)) | Select-Object -First 1
    if ($null -eq $answer.Code) { Add-Result '미확인' $tool.Name '제한 시간 안에 답이 없음' }
    elseif ($answer.Code -ne 0) { Add-Result '실패' $tool.Name ('실행 오류 (종료 코드 {0})' -f $answer.Code) }
    else {
        Add-Result '정상' $tool.Name $line
        if ($tool.Cmd -eq 'java' -and $line -match '"(?:1\.)?(\d+)') { $javaMajor = [int]$Matches[1] }
    }
}

if ($dockerInfo) {
    $answer = Receive-Tool $dockerInfo $deadline
    if ($answer.Code -eq 0 -and $answer.Out) { Add-Result '정상' 'Docker 실행 상태' ('켜져 있음 (서버 {0})' -f $answer.Out) }
    elseif ($null -eq $answer.Code) { Add-Result '미확인' 'Docker 실행 상태' '제한 시간 안에 답이 없음' }
    else { Add-Result '주의' 'Docker 실행 상태' '꺼져 있음. 쓰기 전에 Docker Desktop을 켠다' }
}

# ---------- 2. 설치된 JDK ----------
function Get-JdkVersion([string]$Dir) {
    if (-not (Test-Path -LiteralPath (Join-Path $Dir 'bin\javac.exe'))) { return '' }
    $release = Join-Path $Dir 'release'
    if (Test-Path -LiteralPath $release) {
        $match = Select-String -LiteralPath $release -Pattern '^JAVA_VERSION="([^"]+)"' | Select-Object -First 1
        if ($match) { return $match.Matches[0].Groups[1].Value }
    }
    return (Split-Path $Dir -Leaf)
}
$jdkParents = @(
    "$env:ProgramFiles\Java", "$env:ProgramFiles\Eclipse Adoptium", "$env:ProgramFiles\Microsoft",
    "$env:ProgramFiles\Amazon Corretto", "$env:ProgramFiles\Zulu", "$env:USERPROFILE\.jdks"
)
$jdks = @()
foreach ($parent in $jdkParents) {
    if (-not (Test-Path -LiteralPath $parent)) { continue }
    foreach ($dir in Get-ChildItem -LiteralPath $parent -Directory -ErrorAction SilentlyContinue) {
        $version = Get-JdkVersion $dir.FullName
        if (-not $version) { continue }
        $major = 0
        if ($version -match '^(?:1\.)?(\d+)') { $major = [int]$Matches[1] }
        $jdks += [pscustomobject]@{ Version = $version; Major = $major }
    }
}
$jdkText = (@($jdks | Sort-Object Major -Descending | ForEach-Object { $_.Version }) -join ', ')
if ($jdks.Count -eq 0) {
    if (Get-Command javac -CommandType Application -ErrorAction SilentlyContinue) { Add-Result '정상' '설치된 JDK' '흔한 설치 위치에는 없지만 PATH에 javac가 있음' }
    else { Add-Result '주의' '설치된 JDK' '흔한 설치 위치와 PATH에서 찾지 못함. 필요하면 공지의 버전을 설치' }
}
else {
    $newest = ($jdks | Measure-Object Major -Maximum).Maximum
    if ($javaMajor -gt 0 -and $javaMajor -lt $newest) {
        Add-Result '주의' '설치된 JDK' ('{0}. PATH의 java는 {1} → 프로젝트 버전에 맞게 JAVA_HOME과 PATH 확인' -f $jdkText, $javaMajor)
    } else { Add-Result '정상' '설치된 JDK' $jdkText }
}
if ($env:JAVA_HOME) {
    $homeVersion = Get-JdkVersion $env:JAVA_HOME
    $homeMajor = 0
    if ($homeVersion -match '^(?:1\.)?(\d+)') { $homeMajor = [int]$Matches[1] }
    if ($homeVersion -and $javaMajor -gt 0 -and $homeMajor -ne $javaMajor) {
        Add-Result '주의' 'JAVA_HOME' ('JDK {0}. PATH의 java({1})와 버전이 달라 터미널과 빌드 도구가 다른 JDK를 쓸 수 있음' -f $homeVersion, $javaMajor)
    } elseif ($homeVersion) { Add-Result '정상' 'JAVA_HOME' ('JDK {0}. 프로젝트가 요구하는 버전인지 확인' -f $homeVersion) }
    else { Add-Result '주의' 'JAVA_HOME' '값은 있지만 그 폴더에 javac가 없음' }
} else { Add-Result '주의' 'JAVA_HOME' '설정 안 됨 (Gradle·IDE가 다른 JDK를 쓸 수 있음)' }

# ---------- 3. Git 사용자 설정 (이메일은 도메인만 보여 준다) ----------
# 저장소 밖에서 읽어 시스템 설정과 사용자 설정을 합친 실제 값을 본다.
function Get-GitSetting([string]$Key) {
    $handle = Start-Tool 'git' ('-C "{0}/" config --get {1}' -f $env:SystemDrive, $Key)
    if (-not $handle) { return '' }
    return (Receive-Tool $handle (Get-Date).AddSeconds($TimeoutSec)).Out
}
if (Get-Command git -CommandType Application -ErrorAction SilentlyContinue) {
    if (Get-GitSetting 'user.name') { Add-Result '정상' 'Git 이름' '설정됨' } else { Add-Result '실패' 'Git 이름' '설정 안 됨' }
    $mail = Get-GitSetting 'user.email'
    if (-not $mail) { Add-Result '실패' 'Git 이메일' '설정 안 됨' }
    elseif ($mail -match 'noreply\.github\.com$') {
        Add-Result '주의' 'Git 이메일' 'GitHub 가림 주소. GitLab 저장소에서는 git config --local user.email 로 GitLab 계정 이메일을 쓴다'
    } else { Add-Result '정상' 'Git 이메일' ('설정됨 (@{0}). GitLab 계정 이메일과 같은지 확인' -f ($mail -split '@')[-1]) }
    $crlf = Get-GitSetting 'core.autocrlf'
    if (-not $crlf) { $crlf = '설정 안 됨' }
    Add-Result '정상' 'Git 줄바꿈' ('core.autocrlf = {0}. 팀 저장소의 .gitattributes가 이 값보다 먼저다' -f $crlf)
}

# ---------- 4. 디스크 ----------
$systemDrive = New-Object System.IO.DriveInfo($env:SystemDrive)
$freeGB = [Math]::Round($systemDrive.AvailableFreeSpace / 1GB)
$diskText = '{0} 남은 공간 {1}GB' -f $env:SystemDrive, $freeGB
if ($freeGB -lt 5) { Add-Result '실패' '디스크' $diskText }
elseif ($freeGB -lt 20) { Add-Result '주의' '디스크' ($diskText + '. Docker 이미지와 빌드 결과가 금방 채운다') }
else { Add-Result '정상' '디스크' $diskText }

# ---------- 5. Git 서버 연결 (-GitHost) ----------
if ($GitHost) {
    $server = $GitHost.Trim()
    if ($server -match '^[a-z][a-z0-9+.-]*://') { $server = ([uri]$server).Host }
    else { $server = (($server -split '@')[-1] -split '[/:]')[0] }
    foreach ($port in 443, 22) {
        $client = New-Object System.Net.Sockets.TcpClient
        $opened = $false
        try { $opened = $client.ConnectAsync($server, $port).Wait(4000) -and $client.Connected } catch { } finally { $client.Close() }
        $label = '{0}:{1}' -f $server, $port
        if ($opened) { Add-Result '정상' $label '연결됨. 프로젝트 접근 권한은 로그인해서 확인' }
        elseif ($port -eq 22) { Add-Result '주의' $label '연결 안 됨. HTTPS로 받으면 상관없음' }
        else { Add-Result '실패' $label '연결 안 됨. 네트워크나 VPN 확인' }
    }
}

# ---------- 6. 저장소 상태 (-RepoRoot) ----------
function Find-Repo([string]$Path, [int]$Depth) {
    if (Test-Path -LiteralPath (Join-Path $Path '.git')) { return $Path }
    if ($Depth -le 0) { return }
    foreach ($dir in Get-ChildItem -LiteralPath $Path -Directory -ErrorAction SilentlyContinue) {
        if ($dir.Name -in 'node_modules', 'target', 'build', 'dist', '.venv', 'venv') { continue }
        Find-Repo $dir.FullName ($Depth - 1)
    }
}
foreach ($root in $RepoRoot) {
    if (-not (Test-Path -LiteralPath $root -PathType Container)) { Add-Result '미확인' $root '폴더가 없음'; continue }
    $repos = @(Find-Repo (Resolve-Path -LiteralPath $root).ProviderPath 2)
    if ($repos.Count -eq 0) { Add-Result '미확인' $root '두 단계 아래까지 Git 저장소가 없음'; continue }
    foreach ($repo in $repos) {
        $name = Split-Path $repo -Leaf
        # 한 저장소의 조회를 한꺼번에 띄우고, 하나라도 답을 못 받으면 정상이라고 하지 않는다.
        $queries = [ordered]@{
            'status'      = 'status --porcelain=v1 --untracked-files=normal'
            'stash list'  = 'stash list'
            'remote'      = 'remote'
            'HEAD'        = 'rev-parse --verify --quiet HEAD'
            'branch'      = 'symbolic-ref --quiet HEAD'
            'rev-list'    = 'rev-list --count HEAD --branches --not --remotes'
            'rev-list (HEAD 없음)' = 'rev-list --count --branches --not --remotes'
        }
        $handles = @{}
        foreach ($key in $queries.Keys) { $handles[$key] = Start-Tool 'git' ('-c core.fsmonitor=false -C "{0}" {1}' -f $repo.TrimEnd('\'), $queries[$key]) }
        $until = (Get-Date).AddSeconds($TimeoutSec)
        $answers = @{}
        foreach ($key in $queries.Keys) { $answers[$key] = if ($handles[$key]) { Receive-Tool $handles[$key] $until } else { [pscustomobject]@{ Code = $null; Out = ''; Err = '' } } }

        $hasCommit = $answers['HEAD'].Code -eq 0
        # 지금 브랜치에 첫 커밋이 없어도 다른 브랜치에 안 올린 커밋이 있을 수 있다.
        $unpushed = if ($hasCommit) { $answers['rev-list'] } else { $answers['rev-list (HEAD 없음)'] }
        $failed = @('status', 'stash list', 'remote' | Where-Object { $answers[$_].Code -ne 0 })
        # 아래 둘은 종료 코드 1이 "없음"이라는 정상 답이다.
        $failed += @('HEAD', 'branch' | Where-Object { $answers[$_].Code -notin 0, 1 })
        if ($unpushed.Code -ne 0 -or $unpushed.Out -notmatch '^\d+$') { $failed += 'rev-list' }

        $notes = @()
        if ($answers['status'].Code -eq 0) {
            $entries = @(Get-Lines $answers['status'].Out)
            $new = @($entries | Where-Object { $_.StartsWith('??') }).Count
            if ($entries.Count - $new) { $notes += '커밋 안 한 수정 {0}' -f ($entries.Count - $new) }
            if ($new) { $notes += "추적 안 하는 파일·폴더 $new" }
        }
        if ($answers['stash list'].Code -eq 0) {
            $stash = @(Get-Lines $answers['stash list'].Out).Count
            if ($stash) { $notes += "스태시 $stash" }
        }
        if (-not $hasCommit -and $answers['HEAD'].Code -eq 1) { $notes += '지금 브랜치에 커밋 없음' }
        if ($hasCommit -and $answers['branch'].Code -eq 1) { $notes += '브랜치에 연결 안 된 상태 (detached HEAD)' }
        if ($answers['remote'].Code -eq 0 -and -not $answers['remote'].Out) { $notes += '원격 없음 (이 PC에만 있음)' }
        elseif ($failed -notcontains 'rev-list' -and [int]$unpushed.Out -gt 0) {
            $notes += '안 올린 커밋 {0}' -f $unpushed.Out     # 어떤 원격 브랜치에도 없는 커밋
        }

        if ($failed.Count) { Add-Result '미확인' $name ((@('조회 실패: ' + ($failed -join ', ')) + $notes) -join '. ') }
        elseif ($notes.Count) { Add-Result '주의' $name ($notes -join ', ') }
        else { Add-Result '정상' $name '남은 변경 없음' }
    }
}

# ---------- 출력 ----------
$colors = @{ '정상' = 'Green'; '주의' = 'Yellow'; '실패' = 'Red'; '미확인' = 'DarkYellow' }
Write-Host ''
Write-Host ('개발 PC 점검  {0}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm'))
foreach ($row in $results) {
    Write-Host ('[{0}] ' -f $row.State) -ForegroundColor $colors[$row.State] -NoNewline
    Write-Host ('{0}: {1}' -f $row.Item, $row.Detail)
}
$count = @{}
foreach ($state in '정상', '주의', '실패', '미확인') { $count[$state] = @($results | Where-Object { $_.State -eq $state }).Count }
Write-Host ''
Write-Host ('정상 {0} · 주의 {1} · 실패 {2} · 미확인 {3}' -f $count['정상'], $count['주의'], $count['실패'], $count['미확인'])
if ($RepoRoot.Count) { Write-Host '안 올린 커밋은 마지막 fetch 기준이다. 저장소 이름이 들어 있으니 이 결과를 그대로 공유하지 않는다.' }
if ($count['실패'] -gt 0) { exit 1 }
exit 0
