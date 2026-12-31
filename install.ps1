# 长图文积木台（feis-longform-studio）— Windows 一键安装脚本
# 用法：在仓库根目录打开 PowerShell，执行：powershell -ExecutionPolicy Bypass -File .\install.ps1

param(
    [string]$OutputRoot = ""
)

$ErrorActionPreference = "Stop"

$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$PluginsRoot = Join-Path $env:USERPROFILE ".gemini\config\plugins"
$SkillsRoot = Join-Path $env:USERPROFILE ".gemini\config\skills"
$PluginDest = Join-Path $PluginsRoot "longform-studio"
$SkillDest = Join-Path $SkillsRoot "feis-longform"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "未检测到 Node.js，请先安装 Node.js 20+ 后重试。"
    exit 1
}

function Get-PythonVersionTuple([string]$PyExe) {
    try {
        $ver = & $PyExe -c "import sys; print(f'{sys.version_info.major}.{sys.version_info.minor}')" 2>$null
        if ($ver -match '^(\d+)\.(\d+)$') {
            return @([int]$Matches[1], [int]$Matches[2])
        }
    } catch {}
    return $null
}

$Candidates = @(
    (Join-Path $env:USERPROFILE ".local\bin\python3.13.exe"),
    (Join-Path $env:USERPROFILE ".local\bin\python3.12.exe"),
    (Join-Path $env:USERPROFILE ".local\bin\python3.11.exe"),
    (Join-Path $env:USERPROFILE ".local\bin\python3.10.exe")
)
foreach ($cmdName in @("python3", "python")) {
    $cmd = Get-Command $cmdName -ErrorAction SilentlyContinue
    if ($cmd -and $cmd.Source -and ($cmd.Source -notmatch "WindowsApps")) {
        $Candidates += $cmd.Source
    }
}

$PyCmd = $null
foreach ($cand in ($Candidates | Select-Object -Unique)) {
    if ($cand -and (Test-Path $cand)) {
        $vt = Get-PythonVersionTuple $cand
        if ($vt -and (($vt[0] -gt 3) -or ($vt[0] -eq 3 -and $vt[1] -ge 10))) {
            $PyCmd = $cand
            break
        }
    }
}
if (-not $PyCmd) {
    Write-Error "未检测到 Python 3.10+，请安装 Python 3.10+ 后重试。"
    exit 1
}
Write-Host "检测到 Python: $PyCmd" -ForegroundColor Green

$Utf8NoBom = New-Object System.Text.UTF8Encoding($false)

New-Item -ItemType Directory -Force -Path (Join-Path $PluginDest "fonts\local") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $PluginDest "fonts\custom") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $PluginDest "assets") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $PluginDest "src") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $PluginDest "sidecars") | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $PluginDest "skills") | Out-Null
New-Item -ItemType Directory -Force -Path $SkillDest | Out-Null

Copy-Item -Force (Join-Path $RepoRoot "plugin.json") $PluginDest
Copy-Item -Force (Join-Path $RepoRoot "assets\logo.svg") (Join-Path $PluginDest "assets\logo.svg")
Copy-Item -Force -Recurse (Join-Path $RepoRoot "sidecars\panel") (Join-Path $PluginDest "sidecars")
Copy-Item -Force -Recurse (Join-Path $RepoRoot "src\*") (Join-Path $PluginDest "src")
Copy-Item -Force -Recurse (Join-Path $RepoRoot "skills\longform-studio") (Join-Path $PluginDest "skills")

# 仅同步开源英文字体，严格保护用户已安装的本地与自定义字体
Get-ChildItem (Join-Path $RepoRoot "fonts\*.ttf") | ForEach-Object {
    Copy-Item -Force $_.FullName (Join-Path $PluginDest "fonts")
}
Copy-Item -Force (Join-Path $RepoRoot "fonts\OFL-NOTICE.md") (Join-Path $PluginDest "fonts\OFL-NOTICE.md")
Copy-Item -Force (Join-Path $RepoRoot "skills\feis-longform\SKILL.md") (Join-Path $SkillDest "SKILL.md")

# 写入 sidecar.json 环境变量
$SidecarJsonPath = Join-Path $PluginDest "sidecars\panel\sidecar.json"
$SidecarCfg = Get-Content $SidecarJsonPath -Raw -Encoding UTF8 | ConvertFrom-Json
$EnvObj = [ordered]@{
    PYTHONUTF8 = "1"
    LONGFORM_PYTHON = $PyCmd
}
if ($OutputRoot) { $EnvObj["LONGFORM_OUTPUT_ROOT"] = $OutputRoot }
$SidecarCfg | Add-Member -Force -NotePropertyName "env" -NotePropertyValue $EnvObj
[System.IO.File]::WriteAllText($SidecarJsonPath, ($SidecarCfg | ConvertTo-Json -Depth 6), $Utf8NoBom)

Write-Host ""
Write-Host "安装完成！" -ForegroundColor Cyan
Write-Host "  插件目录 -> $PluginDest"
Write-Host "  配套技能 -> $SkillDest"
if ($OutputRoot) { Write-Host "  导出目录 -> $OutputRoot" }
Write-Host ""
Write-Host "如尚未安装 Playwright，导出 1080px 高清长图前请执行：" -ForegroundColor Yellow
Write-Host "  `"$PyCmd`" -m pip install playwright"
Write-Host "重启 Antigravity 后，在右侧栏打开「长图文积木台」即可使用。" -ForegroundColor Green
