@echo off
setlocal

set "TYPORA_EXE=F:\Typora\Typora.exe"

set /p POST_TITLE=Enter post title: 

if "%POST_TITLE%"=="" (
  echo No title entered. Cancelled.
  pause
  exit /b 1
)

if not exist "%TYPORA_EXE%" (
  echo Typora not found: %TYPORA_EXE%
  pause
  exit /b 1
)

node scripts\new-post.js --editor "%TYPORA_EXE%" "%POST_TITLE%"

if errorlevel 1 (
  pause
  exit /b 1
)

pause
