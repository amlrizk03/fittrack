$ErrorActionPreference = 'Stop'
$projectPath = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $projectPath
function Invoke-Checked {
    param([string]$Program, [string[]]$Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program failed ($LASTEXITCODE). Check network access and retry." }
}
# Obtain current compatible Expo/React/React Native versions from the requested blank template.
# Keep application files intact. The bootstrap directory is ignored by Git.
$bootstrapPath = Join-Path $projectPath ('.bootstrap\' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $bootstrapPath -Force | Out-Null
Push-Location -LiteralPath $bootstrapPath
try {
    Invoke-Checked 'npx.cmd' @('--yes','create-expo-app@latest','fittrack','--template','blank','--no-install')
} finally { Pop-Location }
$templatePath = Join-Path $bootstrapPath 'fittrack\package.json'
$template = Get-Content -LiteralPath $templatePath -Raw | ConvertFrom-Json
$current = Get-Content -LiteralPath (Join-Path $projectPath 'package.json') -Raw | ConvertFrom-Json
$current.dependencies = $template.dependencies
$current.main = 'expo-router/entry'
$manifestJson = $current | ConvertTo-Json -Depth 10
[System.IO.File]::WriteAllText((Join-Path $projectPath 'package.json'), $manifestJson, (New-Object System.Text.UTF8Encoding($false)))
Invoke-Checked 'npm.cmd' @('install')
$packages = @('expo-router','react-native-safe-area-context','react-native-screens','expo-linking','expo-constants','expo-status-bar','firebase','@react-native-async-storage/async-storage','expo-location','expo-sensors','expo-haptics','expo-notifications','expo-font','@expo/vector-icons','@expo-google-fonts/marck-script','@expo-google-fonts/andika','react-native-maps','react-native-svg','react-dom','react-native-web')
Invoke-Checked 'npx.cmd' (@('expo','install') + $packages)
Invoke-Checked 'npx.cmd' @('expo','install','--fix')
Invoke-Checked 'npm.cmd' @('run','check')
Invoke-Checked 'npm.cmd' @('test')
Invoke-Checked 'npx.cmd' @('--yes','expo-doctor')
Write-Host 'Setup completed. Configure .env and Firebase rules, then run npm start.'
