from django.urls import path
from . import views

urlpatterns = [
    # Public event APIs
    path("", views.event_list, name="event-list"),
    path("<int:event_id>/", views.event_detail, name="event-detail"),

    # Admin event APIs
    path("create/", views.create_event, name="event-create"),
    path("<int:event_id>/update/", views.update_event, name="event-update"),
    path("<int:event_id>/delete/", views.delete_event, name="event-delete"),
]