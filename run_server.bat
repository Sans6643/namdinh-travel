@echo off
set PATH=C:\nodejs_portable\node-v20.15.0-win-x64;%PATH%
cd /d "%~dp0server"
echo Dang khoi dong server...
npm start
pause
