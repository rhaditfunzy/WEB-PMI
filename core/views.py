from django.contrib import messages
from django.contrib.auth.decorators import login_required, user_passes_test
from django.core.paginator import Paginator
from django.db.models import Q
from django.shortcuts import get_object_or_404, redirect, render
from django.utils import timezone
from .forms import ContactForm
from .models import (AuditLog, BoardMember, Document, Event, GalleryItem,
                     NewsArticle, Page, Partner, SiteSetting, ContactMessage)

def home(request):
    context = {
        "latest_news": NewsArticle.objects.filter(is_published=True)[:3],
        "upcoming_events": Event.objects.filter(is_published=True, starts_at__gte=timezone.now())[:3],
        "members": BoardMember.objects.filter(is_active=True)[:4],
        "partners": Partner.objects.filter(is_active=True)[:6],
    }
    return render(request, "core/home.html", context)

def about(request):
    return render(request, "core/about.html")

def page_detail(request, slug):
    page = get_object_or_404(Page, slug=slug, is_published=True)
    return render(request, "core/page_detail.html", {"page": page})

def news_list(request):
    qs = NewsArticle.objects.filter(is_published=True)
    term = request.GET.get("q", "").strip()
    if term: qs = qs.filter(Q(title__icontains=term) | Q(summary__icontains=term) | Q(body__icontains=term))
    page_obj = Paginator(qs, 9).get_page(request.GET.get("page"))
    return render(request, "core/news_list.html", {"page_obj": page_obj, "term": term})

def news_detail(request, slug):
    article = get_object_or_404(NewsArticle, slug=slug, is_published=True)
    return render(request, "core/news_detail.html", {"article": article})

def events(request):
    return render(request, "core/events.html", {"events": Event.objects.filter(is_published=True)})

def organization(request):
    return render(request, "core/organization.html", {"members": BoardMember.objects.filter(is_active=True), "partners": Partner.objects.filter(is_active=True)})

def gallery(request):
    return render(request, "core/gallery.html", {"items": GalleryItem.objects.filter(is_published=True)})

def documents(request):
    return render(request, "core/documents.html", {"documents": Document.objects.filter(is_public=True)})

def contact(request):
    form = ContactForm(request.POST or None)
    if request.method == "POST" and form.is_valid():
        form.save()
        messages.success(request, "Pesan berhasil dikirim. Terima kasih telah menghubungi kami.")
        return redirect("contact")
    return render(request, "core/contact.html", {"form": form})

@login_required
def dashboard(request):
    if not request.user.is_staff:
        messages.error(request, "Akun ini belum diberi akses pengelola.")
        return redirect("home")
    counts = {
        "news": NewsArticle.objects.count(), "events": Event.objects.count(),
        "pages": Page.objects.count(), "messages": ContactMessage.objects.filter(is_read=False).count(),
        "documents": Document.objects.count(), "gallery": GalleryItem.objects.count(),
    }
    return render(request, "core/dashboard.html", {"counts": counts, "logs": AuditLog.objects.all()[:8], "recent_messages": ContactMessage.objects.all()[:5]})
