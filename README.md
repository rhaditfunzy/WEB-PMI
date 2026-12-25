# Website Organisasi — Python Edition

Website resmi untuk **satu organisasi** dengan backend Django dan database SQLite. Tidak membutuhkan Node.js, npm, Docker, PostgreSQL, atau Prisma.

## Kebutuhan
- Windows 10/11 64-bit
- Python 3.11 atau lebih baru (disarankan Python 3.12)
- Koneksi internet saat instalasi pertama untuk mengunduh Django dan Pillow

Unduh Python dari https://www.python.org/downloads/windows/ . Saat instalasi, centang **Add python.exe to PATH**.

## Instalasi Windows (cara paling mudah)
1. Ekstrak ZIP ke folder biasa, misalnya `C:\WebsiteOrganisasi`.
2. Buka folder tersebut di VS Code.
3. Klik dua kali `setup.bat` (atau jalankan `setup.bat` dari terminal).
4. Buat akun administrator saat diminta. Simpan kata sandinya.
5. Setelah selesai, jalankan `run.bat`.
6. Buka http://127.0.0.1:8000/ .

Panel dashboard: http://127.0.0.1:8000/dashboard/
Panel admin Django: http://127.0.0.1:8000/django-admin/

## Perintah manual (PowerShell)
```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python manage.py makemigrations core
python manage.py migrate
python manage.py setup_roles
python manage.py seed_demo
python manage.py createsuperuser
python manage.py runserver
```
Jika PowerShell memblokir aktivasi venv, gunakan `setup.bat` / `run.bat` atau jalankan `Set-ExecutionPolicy -Scope Process Bypass` pada terminal itu saja.

## Mengelola website
- Masuk melalui `/masuk/` untuk dashboard.
- Dashboard menyediakan pintasan ke panel admin Django.
- Tambah atau ubah identitas organisasi melalui **Pengaturan Website**.
- Konten contoh bertanda contoh dapat diedit atau dihapus.
- Buat akun tambahan melalui panel admin → Users. Beri tanda **Staff status** hanya kepada pengelola yang memang dipercaya.
- Peran bawaan dibuat otomatis: Administrator, Editor, Author, dan Viewer. Atur keanggotaan melalui panel admin → Users → Groups. Pengguna yang harus masuk ke panel admin juga perlu diberi tanda **Staff status**. Django menyediakan Groups dan Permissions untuk membatasi akses tiap kelompok pengguna.

## Fitur
- Halaman beranda dan profil organisasi
- Halaman tambahan yang bisa dimasukkan ke menu
- Berita dengan gambar sampul dan status publikasi
- Agenda kegiatan
- Struktur pengurus dan mitra
- Galeri foto
- Dokumen publik dan unggahan berkas
- Formulir kontak dan kotak pesan
- Login pengelola, dashboard ringkas, audit aktivitas pengelolaan
- SQLite lokal, migrasi database, validasi kata sandi, CSRF, sesi aman

## Lokasi data
- Database: `db.sqlite3`
- Unggahan: folder `media/`

**Cadangkan keduanya** secara berkala. Jangan hapus `db.sqlite3` atau folder `media` jika ingin mempertahankan data.

## Penting sebelum dipublikasikan ke internet
Ini disiapkan untuk penggunaan pribadi/lokal dan pengembangan. Jangan gunakan `DEBUG=True` dan kunci development bawaan untuk hosting publik. Atur `DJANGO_SECRET_KEY` ke nilai rahasia yang kuat melalui environment server, atur `ALLOWED_HOSTS`, gunakan HTTPS, siapkan backup, dan jalankan `python manage.py check --deploy`. Server bawaan `runserver` hanya untuk pengembangan, bukan server produksi. File upload harus ditinjau dan ukuran/jenis berkas dibatasi saat dipublikasikan.

Konten contoh bukan data organisasi sungguhan. Ganti nama, alamat, kontak, profil, dan seluruh contoh sebelum digunakan resmi.
