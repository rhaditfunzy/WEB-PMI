from django.urls import path
from django.contrib.auth import views as auth_views
from . import views

urlpatterns = [
    path("", views.home, name="home"),
    path("tentang/", views.about, name="about"),
    path("halaman/<slug:slug>/", views.page_detail, name="page_detail"),
    path("berita/", views.news_list, name="news_list"),
    path("berita/<slug:slug>/", views.news_detail, name="news_detail"),
    path("agenda/", views.events, name="events"),
    path("organisasi/", views.organization, name="organization"),
    path("galeri/", views.gallery, name="gallery"),
    path("dokumen/", views.documents, name="documents"),
    path("kontak/", views.contact, name="contact"),
    path("masuk/", auth_views.LoginView.as_view(template_name="core/login.html"), name="login"),
    path("keluar/", auth_views.LogoutView.as_view(), name="logout"),
    path("dashboard/", views.dashboard, name="dashboard"),
]
