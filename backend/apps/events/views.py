import json

from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db.models import Q, Min, Max

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import JSONParser, MultiPartParser, FormParser
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework.response import Response

from .models import Event, Artist, EventImage
from .serializers import EventSerializer


def get_event_payload(request):
    """
    Convert ticket_types JSON strings from multipart requests
    into Python lists. Normal JSON requests remain supported.
    """
    data = request.data.copy()

    ticket_types = data.get("ticket_types")

    if isinstance(ticket_types, str):
        try:
            data["ticket_types"] = json.loads(ticket_types)
        except json.JSONDecodeError:
            raise ValueError("Invalid ticket_types JSON data.")

    return data


# PUBLIC EVENT DETAIL
@api_view(["GET"])
@permission_classes([AllowAny])
def event_detail(request, event_id):

    # Public users, including admins browsing the website,
    # can only view published events.
    event = get_object_or_404(
        Event,
        id=event_id,
        status="PUBLISHED"
    )

    serializer = EventSerializer(
        event,
        context={"request": request},
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK,
    )



@api_view(["POST"])
@permission_classes([IsAdminUser])
@parser_classes([JSONParser, MultiPartParser, FormParser])
def create_event(request):

    try:
        payload = get_event_payload(request)
    except ValueError as error:
        return Response(
            {"error": str(error)},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = EventSerializer(
        data=payload,
        context={"request": request},
    )

    if serializer.is_valid():
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )



@api_view(["PUT", "PATCH"])
@permission_classes([IsAdminUser])
@parser_classes([JSONParser, MultiPartParser, FormParser])
def update_event(request, event_id):

    event = get_object_or_404(Event, id=event_id)

    try:
        payload = get_event_payload(request)
    except ValueError as error:
        return Response(
            {"error": str(error)},
            status=status.HTTP_400_BAD_REQUEST,
        )

    serializer = EventSerializer(
        event,
        data=payload,
        partial=request.method == "PATCH",
        context={"request": request},
    )

    if serializer.is_valid():
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_200_OK,
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )



@api_view(["DELETE"])
@permission_classes([IsAdminUser])
def delete_event(request, event_id):

    event = get_object_or_404(Event, id=event_id)
    event.delete()

    return Response(
        status=status.HTTP_204_NO_CONTENT,
    )



@api_view(["POST"])
@permission_classes([IsAdminUser])
def cancel_event(request, event_id):

    event = get_object_or_404(Event, id=event_id)

    if event.status == "CANCELLED":
        return Response(
            {"error": "This event is already cancelled."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    event.status = "CANCELLED"
    event.save(update_fields=["status"])

    return Response(
        {"message": "Event cancelled successfully."},
        status=status.HTTP_200_OK,
    )



@api_view(["GET"])
@permission_classes([AllowAny])
def event_list(request):

    # Everyone sees only upcoming published events.
    events = Event.objects.filter(
        status="PUBLISHED",
        date__gte=timezone.now()
    )

    search = request.query_params.get("search")

    if search:
        events = events.filter(
            Q(name__icontains=search)
            | Q(venue__icontains=search)
            | Q(category__icontains=search)
        )

    category = request.query_params.get("category")

    if category:
        events = events.filter(
            category__iexact=category.strip()
        )

    event_date = request.query_params.get("date")

    if event_date:
        events = events.filter(date__date=event_date)

    min_price = request.query_params.get("min_price")

    if min_price:
        events = events.filter(
            ticket_types__price__gte=min_price
        )

    max_price = request.query_params.get("max_price")

    if max_price:
        events = events.filter(
            ticket_types__price__lte=max_price
        )

    events = events.distinct()

    sort_by = request.query_params.get("sort_by")

    if sort_by == "price_low":
        events = events.annotate(
            lowest_price=Min("ticket_types__price")
        ).order_by("lowest_price", "date")

    elif sort_by == "price_high":
        events = events.annotate(
            highest_price=Max("ticket_types__price")
        ).order_by("-highest_price", "date")

    else:
        events = events.order_by("date")

    serializer = EventSerializer(
        events,
        many=True,
        context={"request": request},
    )

    return Response(
        serializer.data,
        status=status.HTTP_200_OK,
    )



@api_view(["POST"])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser])
def add_artist(request, event_id):

    event = get_object_or_404(Event, id=event_id)

    name = request.data.get("name", "").strip()

    if not name:
        return Response(
            {"name": "Artist name is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    artist = Artist.objects.create(
        event=event,
        name=name,
        image=request.FILES.get("image"),
    )

    return Response(
        {
            "id": artist.id,
            "name": artist.name,
            "image": (
                request.build_absolute_uri(artist.image.url)
                if artist.image else None
            ),
        },
        status=status.HTTP_201_CREATED,
    )



@api_view(["DELETE"])
@permission_classes([IsAdminUser])
def delete_artist(request, event_id, artist_id):

    artist = get_object_or_404(
        Artist,
        id=artist_id,
        event_id=event_id,
    )

    artist.delete()

    return Response(
        status=status.HTTP_204_NO_CONTENT,
    )



@api_view(["POST"])
@permission_classes([IsAdminUser])
@parser_classes([MultiPartParser, FormParser])
def add_gallery_image(request, event_id):

    event = get_object_or_404(Event, id=event_id)

    image = request.FILES.get("image")

    if not image:
        return Response(
            {"image": "Gallery image is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    gallery_image = EventImage.objects.create(
        event=event,
        image=image,
        caption=request.data.get("caption", ""),
    )

    return Response(
        {
            "id": gallery_image.id,
            "image": request.build_absolute_uri(
                gallery_image.image.url
            ),
            "caption": gallery_image.caption,
        },
        status=status.HTTP_201_CREATED,
    )



@api_view(["DELETE"])
@permission_classes([IsAdminUser])
def delete_gallery_image(request, event_id, image_id):

    gallery_image = get_object_or_404(
        EventImage,
        id=image_id,
        event_id=event_id,
    )

    gallery_image.delete()

    return Response(
        status=status.HTTP_204_NO_CONTENT,
    )



@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_event_list(request):
    events = Event.objects.all().order_by("-created_at")

    serializer = EventSerializer(
        events,
        many=True,
        context={"request": request}
    )

    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_event_detail(request, event_id):
    event = get_object_or_404(Event, id=event_id)

    serializer = EventSerializer(
        event,
        context={"request": request}
    )

    return Response(serializer.data, status=status.HTTP_200_OK)
