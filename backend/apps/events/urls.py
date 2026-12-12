from django.urls import path
from . import views

urlpatterns = [
    # Public event APIs
    path("", views.event_list, name="event-list"),
    path("<int:event_id>/", views.event_detail, name="event-detail"),

    # Admin event APIs
    path("admin/", views.admin_event_list, name="admin-event-list"),
    path("admin/<int:event_id>/", views.admin_event_detail, name="admin-event-detail"),

    path("create/", views.create_event, name="event-create"),
    path("<int:event_id>/update/", views.update_event, name="event-update"),
    path("<int:event_id>/delete/", views.delete_event, name="event-delete"),
    path("<int:event_id>/cancel/", views.cancel_event, name="event-cancel"),

    # Artist management
    path("<int:event_id>/artists/", views.add_artist, name="artist-add"),
    path("<int:event_id>/artists/<int:artist_id>/",views.delete_artist,name="artist-delete"),

    # Event gallery management
    path("<int:event_id>/gallery/", views.add_gallery_image, name="gallery-add"),
    path("<int:event_id>/gallery/<int:image_id>/",views.delete_gallery_image,name="gallery-delete"),
]
