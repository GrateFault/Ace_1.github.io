@echo off
setlocal

echo Current changes:
git status --short
echo.
set /p CONFIRM=Continue with add, commit, and push? (Y/N): 

if /i not "%CONFIRM%"=="Y" (
  echo Publish cancelled.
  pause
  exit /b 1
)

set /p COMMIT_MESSAGE=Enter commit message: 

if "%COMMIT_MESSAGE%"=="" (
  echo No commit message entered. Cancelled.
  pause
  exit /b 1
)

git add .
if errorlevel 1 (
  echo git add failed.
  pause
  exit /b 1
)

git commit -m "%COMMIT_MESSAGE%"
if errorlevel 1 (
  echo git commit failed.
  pause
  exit /b 1
)

git push
if errorlevel 1 (
  echo git push failed.
  pause
  exit /b 1
)

echo Publish complete.
pause
exit /b 0
