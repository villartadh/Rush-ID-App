$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$venv = Join-Path $root '.face-engine'
$modelDir = Join-Path $venv 'models'
$mattingModelPath = Join-Path $modelDir 'modnet-photographic.onnx'
$yunetModelPath = Join-Path $modelDir 'face_detection_yunet_2023mar.onnx'
$mattingModelUrl = 'https://github.com/clibdev/MODNet/releases/latest/download/modnet-photographic.onnx'
$yunetModelUrl = 'https://huggingface.co/pollen-robotics/face_detection_yunet_2023mar/resolve/main/face_detection_yunet_2023mar.onnx'
$expectedMattingSha256 = 'd381d71c0e85f0edc28df99a6dd59544b0c33cc2bf234b1fc22aa417fec127be'
$expectedYuNetSha256 = '8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4'

if (-not (Test-Path $venv)) { py -3 -m venv $venv }
$python = Join-Path $venv 'Scripts\python.exe'
& $python -m pip install --upgrade pip
& $python -m pip install -r (Join-Path $PSScriptRoot 'face-detector-requirements.txt')

New-Item -ItemType Directory -Force -Path $modelDir | Out-Null

function Ensure-Model($url, $path, $expected, $label, $sizeText) {
    if (Test-Path $path) {
        $hash = (Get-FileHash -Algorithm SHA256 -Path $path).Hash.ToLowerInvariant()
        if ($hash -eq $expected) {
            Write-Host "$label model already installed and verified."
            return $true
        }
        Write-Warning "Existing $label model checksum does not match. Re-downloading."
        Remove-Item $path -Force
    }

    try {
        Write-Host "Downloading $label model ($sizeText)..."
        Invoke-WebRequest -Uri $url -OutFile $path -UseBasicParsing
        $hash = (Get-FileHash -Algorithm SHA256 -Path $path).Hash.ToLowerInvariant()
        if ($hash -ne $expected) {
            Remove-Item $path -Force
            throw "$label model checksum mismatch. Expected $expected but received $hash."
        }
        Write-Host "$label model downloaded and SHA-256 verified."
        return $true
    } catch {
        if (Test-Path $path) { Remove-Item $path -Force }
        Write-Warning "$label model download was not completed: $($_.Exception.Message)"
        return $false
    }
}

$yunetReady = Ensure-Model $yunetModelUrl $yunetModelPath $expectedYuNetSha256 'YuNet face detector' '~233 KB'
$modnetReady = Ensure-Model $mattingModelUrl $mattingModelPath $expectedMattingSha256 'MODNet photographic' '~24.7 MB'

Write-Host ''
Write-Host 'Local face/vision engine installed.'
if ($yunetReady) {
    Write-Host 'Face detection: YuNet 2023mar (local/offline at runtime)'
} else {
    Write-Host 'Face detection: Haar fallback will be used.'
}
if ($modnetReady) {
    Write-Host 'Neural matting: MODNet photographic (local/offline at runtime)'
} else {
    Write-Host 'Neural matting: not installed; GrabCut fallback will be used.'
}
