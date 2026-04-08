@echo off
setlocal
cd /d "%~dp0"

if defined JAVA_HOME if exist "%JAVA_HOME%\bin\java.exe" goto :run

if exist "C:\Program Files\Java\jdk-17\bin\java.exe" (
  set "JAVA_HOME=C:\Program Files\Java\jdk-17"
  goto :run
)

for /d %%J in ("C:\Program Files\Java\*") do (
  if exist "%%~fJ\bin\java.exe" (
    set "JAVA_HOME=%%~fJ"
    goto :run
  )
)

echo.
echo  Java JDK not found. Install JDK 17+ or set JAVA_HOME.
echo  Example: set JAVA_HOME=C:\Program Files\Java\jdk-17
echo.
pause
exit /b 1

:run
echo Using JAVA_HOME=%JAVA_HOME%
echo.
echo  When you see: Started SchoolTrackerApplication
echo  Open in your browser: http://localhost:8080/
echo.
echo  Press Ctrl+C to stop the server.
echo.
call "%~dp0mvnw.cmd" spring-boot:run
pause
