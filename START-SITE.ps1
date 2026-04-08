# Run the Spring Boot app so you can open http://localhost:8080/
# Requires JDK 17+ (Maven is downloaded automatically by mvnw.cmd on first run).

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Find-JavaHome {
    if ($env:JAVA_HOME -and (Test-Path "$env:JAVA_HOME\bin\java.exe")) {
        return $env:JAVA_HOME
    }
    $javaCmd = Get-Command java -ErrorAction SilentlyContinue
    if ($javaCmd -and $javaCmd.Source) {
        $bin = Split-Path $javaCmd.Source -Parent
        return (Split-Path $bin -Parent)
    }
    $roots = @(
        "${env:ProgramFiles}\Java",
        "${env:ProgramFiles}\Eclipse Adoptium",
        "${env:ProgramFiles}\Microsoft",
        "${env:LocalAppData}\Programs\Eclipse Adoptium",
        "${env:ProgramFiles}\Amazon Corretto"
    )
    foreach ($root in $roots) {
        if (-not (Test-Path $root)) { continue }
        $javaExe = Get-ChildItem -Path $root -Recurse -Filter "java.exe" -ErrorAction SilentlyContinue |
            Where-Object { $_.FullName -match '\\bin\\java\.exe$' } |
            Select-Object -First 1
        if ($javaExe) {
            return (Split-Path (Split-Path $javaExe.FullName -Parent) -Parent)
        }
    }
    return $null
}

$home = Find-JavaHome
if (-not $home) {
    Write-Host ""
    Write-Host "  Java JDK 17+ was not found." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  Install it, then run this script again. Examples:" -ForegroundColor White
    Write-Host "    winget install Microsoft.OpenJDK.17" -ForegroundColor Cyan
    Write-Host "    winget install EclipseAdoptium.Temurin.17.JDK" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  After install, close and reopen the terminal (or restart the PC)." -ForegroundColor Gray
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

$env:JAVA_HOME = $home
Write-Host "Using JAVA_HOME=$home" -ForegroundColor DarkGray
Write-Host ""
Write-Host "Starting server... When you see 'Started SchoolTrackerApplication', open:" -ForegroundColor Green
Write-Host "  http://localhost:8080/" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C in this window to stop the server." -ForegroundColor Gray
Write-Host ""

& .\mvnw.cmd spring-boot:run
