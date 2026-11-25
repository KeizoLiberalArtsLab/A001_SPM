@echo off
setlocal
cd /d "%~dp0"
set "ELECTRON_RUN_AS_NODE="
set "SPM_TEST_ROOT=%TEMP%\SPM-Waveform-Lab-test-%RANDOM%-%RANDOM%"
mkdir "%SPM_TEST_ROOT%"
set "SPM_SMOKE_EXPORT_DIR=%SPM_TEST_ROOT%\exports"
set "SPM_SMOKE_SCREENSHOT=%SPM_TEST_ROOT%\screenshot.png"
echo Testing the offline app. Please wait...
start "" /wait "SPM Waveform Lab.exe" --offline-smoke --user-data-dir="%SPM_TEST_ROOT%\profile" --enable-logging --log-file="%SPM_TEST_ROOT%\electron.log" > "%SPM_TEST_ROOT%\test.log" 2>&1
set "SPM_TEST_EXIT=%ERRORLEVEL%"
type "%SPM_TEST_ROOT%\test.log"
echo.
echo Exit code: %SPM_TEST_EXIT% (0 = passed)
echo Logs and exports: %SPM_TEST_ROOT%
pause
exit /b %SPM_TEST_EXIT%
