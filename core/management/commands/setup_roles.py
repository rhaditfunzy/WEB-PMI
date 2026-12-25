from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission
from django.contrib.contenttypes.models import ContentType
from core.models import Page, NewsArticle, Event, BoardMember, Partner, GalleryItem, Document, ContactMessage, SiteSetting

class Command(BaseCommand):
    help = "Membuat grup peran bawaan untuk pengelola website."

    def handle(self, *args, **options):
        model_map = {
            "pages": Page, "news": NewsArticle, "events": Event,
            "board": BoardMember, "partners": Partner, "gallery": GalleryItem,
            "documents": Document, "messages": ContactMessage, "settings": SiteSetting,
        }
        def perms_for(models, actions):
            result = []
            for model in models:
                ct = ContentType.objects.get_for_model(model)
                for action in actions:
                    codename = f"{action}_{model._meta.model_name}"
                    try: result.append(Permission.objects.get(content_type=ct, codename=codename))
                    except Permission.DoesNotExist: pass
            return result
        roles = {
            "Administrator": perms_for(list(model_map.values()), ["add", "change", "delete", "view"]),
            "Editor": perms_for([Page, NewsArticle, Event, BoardMember, Partner, GalleryItem, Document], ["add", "change", "view"]),
            "Author": perms_for([NewsArticle], ["add", "change", "view"]),
            "Viewer": perms_for(list(model_map.values()), ["view"]),
        }
        for name, permissions in roles.items():
            group, _ = Group.objects.get_or_create(name=name)
            group.permissions.set(permissions)
            self.stdout.write(f"Peran disiapkan: {name}")
        self.stdout.write(self.style.SUCCESS("Peran bawaan selesai dibuat. Tambahkan pengguna ke grup melalui Django Admin."))
