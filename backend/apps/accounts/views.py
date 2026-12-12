from django.contrib.auth import authenticate

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes,parser_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegisterSerializer
from apps.accounts.bloom_filter import UsernameBloomFilter



def get_user_data(user, request):
    profile_image = None

    if user.profile_image:
        profile_image = request.build_absolute_uri(
            user.profile_image.url
        )

    return {
        "id": user.id,
        "username": user.username,
        "email": user.email,
        "profile_image": profile_image,
        "is_staff": user.is_staff,
        "is_superuser": user.is_superuser,
    }


@api_view(["GET"])
@permission_classes([AllowAny])
def check_username(request):
    username = request.query_params.get("username", "").strip()

    if not username:
        return Response(
            {"error": "Username is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    bloom = UsernameBloomFilter()

    if bloom.might_exist(username):
        return Response({
            "available": False,
            "message": "Username may already be taken."
        })

    return Response({
        "available": True,
        "message": "Username is available."
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def register_user(request):
    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        user = serializer.save()

        # Add username to Bloom Filter after successful registration.
        bloom = UsernameBloomFilter()
        bloom.add(user.username)

        return Response(
            {
                "message": "Account created successfully.",
                "user": get_user_data(user, request),
            },
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def login_user(request):
    username = request.data.get("username")
    password = request.data.get("password")

    if not username or not password:
        return Response(
            {"error": "Username and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(
        request,
        username=username,
        password=password,
    )

    if user is None:
        return Response(
            {"error": "Invalid username or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    refresh = RefreshToken.for_user(user)

    return Response(
        {
            "message": "Login successful.",
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": get_user_data(user, request),
        },
        status=status.HTTP_200_OK,
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):
    return Response(
        get_user_data(request.user, request),
        status=status.HTTP_200_OK,
    )



@api_view(["POST", "DELETE"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def profile_image(request):
    user = request.user

    if request.method == "DELETE":
        if user.profile_image:
            user.profile_image.delete(save=False)
            user.profile_image = None
            user.save(update_fields=["profile_image"])

        return Response(
            {
                "message": "Profile image removed.",
                "profile_image": None,
            },
            status=status.HTTP_200_OK,
        )

    image = request.FILES.get("profile_image")

    if not image:
        return Response(
            {"error": "Please select an image."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if user.profile_image:
        user.profile_image.delete(save=False)

    user.profile_image = image
    user.save(update_fields=["profile_image"])

    return Response(
        {
            "message": "Profile image updated successfully.",
            "profile_image": request.build_absolute_uri(
                user.profile_image.url
            ),
        },
        status=status.HTTP_200_OK,
    )
