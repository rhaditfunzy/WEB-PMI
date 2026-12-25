@echo off
setlocal
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (
  echo Virtual environment belum ada. Jalankan setup.bat terlebih dahulu.
  pause
  exit /b 1
)
echo Website berjalan di http://127.0.0.1:8000/
echo Dashboard: http://127.0.0.1:8000/dashboard/
echo Tekan CTRL+C untuk menghentikan server.
.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
pause
