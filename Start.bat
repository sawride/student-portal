@echo off
setlocal
title Campus - Web
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>&1 || goto :missing
where npm.cmd >nul 2>&1 || goto :missing
node -e "process.exit(parseInt(process.versions.node,10) < 24 ? 1 : 0)" || goto :missing

if not exist "mock-server\node_modules\express\package.json" goto :api
if exist "mock-server\node_modules\cors\package.json" goto :web
:api
echo Installing API dependencies...
call npm.cmd ci --prefix mock-server
if errorlevel 1 goto :failed

:web
if exist "react-app\node_modules\.bin\vite.cmd" goto :launch
echo Installing web dependencies...
call npm.cmd ci --prefix react-app
if errorlevel 1 goto :failed

:launch
echo Campus: http://localhost:5173
echo Login: demo  Password: demo123
echo Close both console windows to stop Campus.
start "Campus - API" cmd.exe /k node mock-server\server.js
if errorlevel 1 goto :failed
call npm.cmd run dev --prefix react-app -- --strictPort --open
if errorlevel 1 goto :failed
popd
exit /b 0

:missing
echo Please install Node.js 24 LTS with npm and restart this file.
goto :stop

:failed
echo Campus could not start. Check the errors above and ports 3001 and 5173.
:stop
popd
pause
exit /b 1
