from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from core.models import SiteSetting, Page, NewsArticle, Event

class Command(BaseCommand):
    help = "Membuat konten contoh yang dapat diedit atau dihapus."
    def handle(self, *args, **options):
        SiteSetting.current()
        Page.objects.get_or_create(slug="sejarah-organisasi", defaults={"title":"Sejarah Organisasi", "excerpt":"Profil singkat organisasi.", "body":"<p>Lengkapi halaman ini melalui dashboard admin.</p>", "is_published":True})
        NewsArticle.objects.get_or_create(slug="selamat-datang", defaults={"title":"Selamat Datang di Website Organisasi", "summary":"Ini adalah berita contoh yang dapat diubah.", "body":"<p>Ganti konten contoh ini dengan informasi resmi organisasi.</p>", "author":"Administrator", "is_published":True})
        Event.objects.get_or_create(slug="agenda-perdana", defaults={"title":"Agenda Organisasi", "description":"Contoh agenda. Silakan ubah atau hapus.", "location":"[Isi lokasi]", "starts_at":timezone.now()+timedelta(days=14), "is_published":True})
        self.stdout.write(self.style.SUCCESS("Konten contoh berhasil disiapkan."))
