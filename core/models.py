from django.db import models
from django.utils.text import slugify
from django.utils import timezone

class TimeStamped(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    class Meta:
        abstract = True

class SiteSetting(TimeStamped):
    organization_name = models.CharField(max_length=180, default="Nama Organisasi")
    tagline = models.CharField(max_length=220, blank=True, default="Bersama melayani dan bertumbuh")
    description = models.TextField(blank=True)
    address = models.TextField(blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=40, blank=True)
    logo = models.ImageField(upload_to="identity/", blank=True)
    facebook = models.URLField(blank=True)
    instagram = models.URLField(blank=True)
    youtube = models.URLField(blank=True)
    def __str__(self): return self.organization_name
    @classmethod
    def current(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

class Page(TimeStamped):
    title = models.CharField(max_length=180)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    excerpt = models.CharField(max_length=300, blank=True)
    body = models.TextField(blank=True, help_text="Isi halaman. HTML sederhana dapat digunakan oleh editor tepercaya.")
    is_published = models.BooleanField(default=False)
    show_in_menu = models.BooleanField(default=True)
    menu_order = models.PositiveIntegerField(default=0)
    class Meta: ordering = ["menu_order", "title"]
    def save(self, *args, **kwargs):
        if not self.slug: self.slug = slugify(self.title)
        super().save(*args, **kwargs)
    def __str__(self): return self.title

class NewsArticle(TimeStamped):
    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    summary = models.CharField(max_length=320, blank=True)
    body = models.TextField()
    cover = models.ImageField(upload_to="news/", blank=True)
    author = models.CharField(max_length=120, blank=True)
    is_published = models.BooleanField(default=False)
    published_at = models.DateTimeField(default=timezone.now)
    class Meta: ordering = ["-published_at", "-created_at"]
    def save(self, *args, **kwargs):
        if not self.slug: self.slug = slugify(self.title)
        super().save(*args, **kwargs)
    def __str__(self): return self.title

class Event(TimeStamped):
    title = models.CharField(max_length=220)
    slug = models.SlugField(max_length=240, unique=True, blank=True)
    description = models.TextField(blank=True)
    location = models.CharField(max_length=220, blank=True)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField(null=True, blank=True)
    poster = models.ImageField(upload_to="events/", blank=True)
    is_published = models.BooleanField(default=False)
    class Meta: ordering = ["starts_at"]
    def save(self, *args, **kwargs):
        if not self.slug: self.slug = slugify(self.title)
        super().save(*args, **kwargs)
    def __str__(self): return self.title

class BoardMember(TimeStamped):
    name = models.CharField(max_length=160)
    position = models.CharField(max_length=160)
    period = models.CharField(max_length=80, blank=True)
    bio = models.TextField(blank=True)
    photo = models.ImageField(upload_to="board/", blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    class Meta: ordering = ["order", "name"]
    def __str__(self): return f"{self.name} — {self.position}"

class Partner(TimeStamped):
    name = models.CharField(max_length=180)
    website = models.URLField(blank=True)
    logo = models.ImageField(upload_to="partners/", blank=True)
    description = models.CharField(max_length=300, blank=True)
    order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    class Meta: ordering = ["order", "name"]
    def __str__(self): return self.name

class GalleryItem(TimeStamped):
    title = models.CharField(max_length=180)
    image = models.ImageField(upload_to="gallery/")
    caption = models.CharField(max_length=300, blank=True)
    taken_at = models.DateField(null=True, blank=True)
    is_published = models.BooleanField(default=False)
    class Meta: ordering = ["-created_at"]
    def __str__(self): return self.title

class Document(TimeStamped):
    title = models.CharField(max_length=180)
    description = models.CharField(max_length=300, blank=True)
    file = models.FileField(upload_to="documents/")
    category = models.CharField(max_length=100, blank=True)
    is_public = models.BooleanField(default=False)
    class Meta: ordering = ["-created_at"]
    def __str__(self): return self.title

class ContactMessage(TimeStamped):
    name = models.CharField(max_length=140)
    email = models.EmailField()
    subject = models.CharField(max_length=180)
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    class Meta: ordering = ["-created_at"]
    def __str__(self): return f"{self.subject} — {self.name}"

class AuditLog(models.Model):
    actor = models.CharField(max_length=150, blank=True)
    action = models.CharField(max_length=40)
    model_name = models.CharField(max_length=100)
    object_label = models.CharField(max_length=220, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    class Meta: ordering = ["-created_at"]
    def __str__(self): return f"{self.actor}: {self.action} {self.model_name}"
