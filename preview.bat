@echo off
setlocal

start "Hexo Server" cmd /k "npm run server"
start "" "http://localhost:4000/Ace_1.github.io/"

exit /b 0
