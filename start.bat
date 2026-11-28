@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  HTML Learning Studio necesita Node.js 20 o superior.
  echo  Descarga: https://nodejs.org/  ^(solo para instalar; la app funciona sin conexión^)
  echo.
  echo  Alternativa si tienes Python:
  echo    python -m http.server 4173 --bind 127.0.0.1
  echo  Despues abre http://127.0.0.1:4173
  echo.
  pause
  exit /b 1
)

node server\serve.mjs %*

if errorlevel 1 (
  echo.
  echo  El servidor se detuvo con un error. Revisa el mensaje anterior.
  pause
)
endlocal
