from django.urls import path

from . import views

urlpatterns = [
    path("register/", views.register_user, name="register"),
    path("login/", views.login_user, name="login"),
    path("me/", views.current_user, name="current-user"),
    path("profile/image/",views.profile_image,name="profile-image"),
    
    path("check-username/", views.check_username, name="check-username"),
]
