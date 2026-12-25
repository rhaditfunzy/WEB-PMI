@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo  SETUP WEBSITE ORGANISASI - DJANGO / SQLITE
echo ============================================
where py >nul 2>nul
if errorlevel 1 (
  echo Python launcher tidak ditemukan. Instal Python 3.11+ dan centang Add Python to PATH.
  pause
  exit /b 1
)
if not exist .venv (
  echo [1/6] Membuat virtual environment...
  py -3 -m venv .venv
  if errorlevel 1 goto error
)
echo [2/5] Memasang dependensi...
.venv\Scripts\python.exe -m pip install --upgrade pip
if errorlevel 1 goto error
.venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 goto error
echo [3/5] Membuat dan menerapkan struktur database SQLite...
.venv\Scripts\python.exe manage.py makemigrations core
if errorlevel 1 goto error
.venv\Scripts\python.exe manage.py migrate
if errorlevel 1 goto error
echo [4/6] Menyiapkan peran dan hak akses...
.venv\Scripts\python.exe manage.py setup_roles
if errorlevel 1 goto error
echo [5/6] Menambahkan konten contoh...
.venv\Scripts\python.exe manage.py seed_demo
if errorlevel 1 goto error
echo [6/6] Membuat akun administrator...
.venv\Scripts\python.exe manage.py createsuperuser
if errorlevel 1 goto error
echo.
echo SETUP SELESAI. Jalankan run.bat untuk membuka website.
pause
exit /b 0
:error
echo.
echo SETUP GAGAL. Periksa pesan error di atas. Pastikan Python dan koneksi internet tersedia.
pause
exit /b 1
