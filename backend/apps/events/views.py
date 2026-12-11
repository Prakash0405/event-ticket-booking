from django.shortcuts import render
from django.shortcuts import get_object_or_404
from django.utils import timezone


from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from .models import Event
from .serializers import EventSerializer
from django.db.models import Q



# Create your views here.


@api_view(["GET"])
@permission_classes([AllowAny])
def event_list(request):
    events = Event.objects.filter(date__gte=timezone.now())

    search = request.query_params.get("search")

    if search:
        events = events.filter(name__icontains=search)

    serializer = EventSerializer(events, many=True)

    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["GET"])
@permission_classes([AllowAny])
def event_detail(request, event_id):
    event = get_object_or_404(Event, id=event_id)

    serializer = EventSerializer(event)

    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_event(request):
    if not request.user.is_staff:
        return Response(
            {"error": "Admin access required."},
            status=status.HTTP_403_FORBIDDEN,
        )

    serializer = EventSerializer(data=request.data)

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
@permission_classes([IsAuthenticated])
def update_event(request, event_id):
    if not request.user.is_staff:
        return Response(
            {"error": "Admin access required."},
            status=status.HTTP_403_FORBIDDEN,
        )

    event = get_object_or_404(Event, id=event_id)

    serializer = EventSerializer(
        event,
        data=request.data,
        partial=request.method == "PATCH",
    )

    if serializer.is_valid():
        serializer.save()

        return Response(serializer.data, status=status.HTTP_200_OK)

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST,
    )


@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_event(request, event_id):
    if not request.user.is_staff:
        return Response(
            {"error": "Admin access required."},
            status=status.HTTP_403_FORBIDDEN,
        )

    event = get_object_or_404(Event, id=event_id)
    event.delete()

    return Response(status=status.HTTP_204_NO_CONTENT)


# List, search, filter and sort upcoming events
@api_view(["GET"])
@permission_classes([AllowAny])
def event_list(request):
    events = Event.objects.filter(date__gte=timezone.now())

   
    search = request.query_params.get("search")

    if search:
        events = events.filter(
            Q(name__icontains=search) |
            Q(venue__icontains=search) |
            Q(category__icontains=search)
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

    # Remove duplicate events caused by database joins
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

    serializer = EventSerializer(events, many=True)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )

