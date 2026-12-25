from .models import SiteSetting, Page

def site_settings(request):
    return {"site": SiteSetting.current(), "menu_pages": Page.objects.filter(is_published=True, show_in_menu=True)}
