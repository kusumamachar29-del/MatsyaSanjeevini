$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$EnvPath = Join-Path $RootDir ".env"

function Update-EnvFile {
    param(
        [string]$Path,
        [hashtable]$Updates
    )

    $lines = @()
    if (Test-Path $Path) {
        $lines = Get-Content -Path $Path -Encoding UTF8
    }

    $seen = @{}
    $result = New-Object System.Collections.Generic.List[string]

    foreach ($line in $lines) {
        $matched = $false
        foreach ($key in $Updates.Keys) {
            if ($line -match "^\s*$([regex]::Escape($key))\s*=") {
                $result.Add("$key=$($Updates[$key])")
                $seen[$key] = $true
                $matched = $true
                break
            }
        }
        if (-not $matched) {
            $result.Add($line)
        }
    }

    foreach ($key in $Updates.Keys) {
        if (-not $seen.ContainsKey($key)) {
            $result.Add("$key=$($Updates[$key])")
        }
    }

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllLines($Path, $result, $utf8NoBom)
}

Write-Host ""
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host " MatsyaSanjeevini - Secure Azure Speech Configuration" -ForegroundColor Cyan
Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "Region: centralindia | Tier: Free F0 | Output: 24 kHz WAV"
Write-Host ""

$secKey = Read-Host -Prompt "Paste your Azure Speech KEY 1 (input is hidden) and press Enter" -AsSecureString
$bstr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secKey)
try {
    $plainKey = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($bstr)
}
finally {
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if ([string]::IsNullOrWhiteSpace($plainKey)) {
    Write-Host "No API key entered. Leaving AZURE_SPEECH_KEY unchanged." -ForegroundColor Yellow
    exit 1
}

$trimmedKey = $plainKey.Trim()
$plainKey = $null

Update-EnvFile -Path $EnvPath -Updates @{
    "AZURE_SPEECH_KEY"        = $trimmedKey
    "AZURE_SPEECH_REGION"     = "centralindia"
    "AZURE_TTS_OUTPUT_FORMAT" = "riff-24khz-16bit-mono-pcm"
    "MATSYA_TTS_CACHE_ENABLED"= "true"
}
$trimmedKey = $null

Write-Host ""
Write-Host "Success: Azure Speech credentials saved securely to .env." -ForegroundColor Green
Write-Host "Closing prompt..." -ForegroundColor DarkGray
Start-Sleep -Seconds 1
