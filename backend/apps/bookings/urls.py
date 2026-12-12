from django.urls import path
from . import views

urlpatterns = [
    path("", views.create_booking, name="create-booking"),
    path("my/", views.my_bookings, name="my-bookings"),
    path("admin/", views.admin_bookings, name="admin-bookings"),
    path("<int:booking_id>/cancel/",views.cancel_booking,name="cancel-booking"),
]