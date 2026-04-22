@echo off
setlocal

start "Hexo Server" cmd /k "npm run server"
start "" "http://localhost:4000"

exit /b 0
