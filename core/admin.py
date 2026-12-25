from django.contrib import admin
from .models import (AuditLog, BoardMember, ContactMessage, Document, Event,
                     GalleryItem, NewsArticle, Page, Partner, SiteSetting)

class AuditedAdmin(admin.ModelAdmin):
    def save_model(self, request, obj, form, change):
        super().save_model(request, obj, form, change)
        AuditLog.objects.create(actor=request.user.get_username(), action="ubah" if change else "buat", model_name=obj.__class__.__name__, object_label=str(obj)[:220])
    def delete_model(self, request, obj):
        AuditLog.objects.create(actor=request.user.get_username(), action="hapus", model_name=obj.__class__.__name__, object_label=str(obj)[:220])
        super().delete_model(request, obj)

@admin.register(SiteSetting)
class SiteSettingAdmin(AuditedAdmin):
    list_display = ("organization_name", "email", "phone")
    fieldsets = (("Identitas", {"fields": ("organization_name", "tagline", "description", "logo")}),("Kontak", {"fields": ("address", "email", "phone")}),("Media sosial", {"fields": ("facebook", "instagram", "youtube")}))

@admin.register(Page)
class PageAdmin(AuditedAdmin):
    list_display = ("title", "is_published", "show_in_menu", "menu_order", "updated_at")
    list_filter = ("is_published", "show_in_menu")
    search_fields = ("title", "body", "excerpt")
    prepopulated_fields = {"slug": ("title",)}

@admin.register(NewsArticle)
class NewsAdmin(AuditedAdmin):
    list_display = ("title", "author", "is_published", "published_at")
    list_filter = ("is_published", "published_at")
    search_fields = ("title", "summary", "body")
    prepopulated_fields = {"slug": ("title",)}

@admin.register(Event)
class EventAdmin(AuditedAdmin):
    list_display = ("title", "starts_at", "location", "is_published")
    list_filter = ("is_published", "starts_at")
    search_fields = ("title", "location", "description")

@admin.register(BoardMember)
class BoardAdmin(AuditedAdmin):
    list_display = ("name", "position", "period", "order", "is_active")
    list_filter = ("is_active", "period")
    search_fields = ("name", "position")

@admin.register(Partner)
class PartnerAdmin(AuditedAdmin):
    list_display = ("name", "website", "order", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name",)

@admin.register(GalleryItem)
class GalleryAdmin(AuditedAdmin):
    list_display = ("title", "taken_at", "is_published")
    list_filter = ("is_published",)
    search_fields = ("title", "caption")

@admin.register(Document)
class DocumentAdmin(AuditedAdmin):
    list_display = ("title", "category", "is_public", "created_at")
    list_filter = ("is_public", "category")
    search_fields = ("title", "description")

@admin.register(ContactMessage)
class ContactAdmin(AuditedAdmin):
    list_display = ("name", "email", "subject", "is_read", "created_at")
    list_filter = ("is_read", "created_at")
    search_fields = ("name", "email", "subject", "message")

@admin.register(AuditLog)
class AuditLogAdmin(admin.ModelAdmin):
    list_display = ("created_at", "actor", "action", "model_name", "object_label")
    list_filter = ("action", "model_name")
    search_fields = ("actor", "object_label")
    readonly_fields = ("created_at", "actor", "action", "model_name", "object_label")
    def has_add_permission(self, request): return False
    def has_change_permission(self, request, obj=None): return False
