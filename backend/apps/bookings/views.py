from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response

from apps.events.models import TicketType
from .models import Booking
from .serializers import BookingSerializer, AdminBookingSerializer


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_booking(request):

    # Admins cannot book tickets.
    if request.user.is_staff or request.user.is_superuser:
        return Response(
            {"error": "Admins are not allowed to book tickets."},
            status=status.HTTP_403_FORBIDDEN
        )

    serializer = BookingSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    quantity = serializer.validated_data["quantity"]
    ticket_type_id = serializer.validated_data["ticket_type"].id

    with transaction.atomic():

        ticket_type = get_object_or_404(
            TicketType.objects.select_for_update().select_related("event"),
            id=ticket_type_id
        )

        event = ticket_type.event

        # Only published events can be booked.
        if event.status != "PUBLISHED":
            return Response(
                {"error": "This event is not available for booking."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent booking past events.
        if event.date <= timezone.now():
            return Response(
                {"error": "Cannot book tickets for past events."},
                status=status.HTTP_400_BAD_REQUEST
            )

        
        if ticket_type.available_quantity < quantity:
            return Response(
                {"error": "Not enough tickets available."},
                status=status.HTTP_400_BAD_REQUEST
            )

        
        ticket_type.available_quantity -= quantity
        ticket_type.save(update_fields=["available_quantity"])

        
        price = ticket_type.price
        total_price = price * quantity

        booking = Booking.objects.create(
            user=request.user,
            ticket_type=ticket_type,
            quantity=quantity,
            price_per_ticket=price,
            total_price=total_price
        )

    return Response(
        BookingSerializer(booking).data,
        status=status.HTTP_201_CREATED
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_bookings(request):

    bookings = Booking.objects.filter(
        user=request.user
    ).select_related(
        "ticket_type",
        "ticket_type__event"
    ).order_by("-booked_at")

    serializer = BookingSerializer(bookings, many=True)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def cancel_booking(request, booking_id):

    if request.user.is_staff or request.user.is_superuser:
        return Response(
            {"error": "Admins cannot cancel customer bookings here."},
            status=status.HTTP_403_FORBIDDEN
        )

    with transaction.atomic():

        booking = get_object_or_404(
            Booking.objects.select_for_update().select_related(
                "ticket_type__event"
            ),
            id=booking_id,
            user=request.user
        )

        if booking.status == "CANCELLED":
            return Response(
                {"error": "This booking is already cancelled."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check whether event has already started.
        if booking.ticket_type.event.date <= timezone.now():
            return Response(
                {"error": "Cannot cancel booking after the event has started."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Lock ticket type before restoring inventory.
        ticket_type = TicketType.objects.select_for_update().get(
            id=booking.ticket_type_id
        )

        # Restore available tickets.
        ticket_type.available_quantity += booking.quantity
        ticket_type.save(update_fields=["available_quantity"])

        # Update booking status.
        booking.status = "CANCELLED"
        booking.save(update_fields=["status"])

    return Response(
        {"message": "Booking cancelled successfully."},
        status=status.HTTP_200_OK
    )


@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_bookings(request):

    bookings = Booking.objects.select_related(
        "user",
        "ticket_type",
        "ticket_type__event"
    ).order_by("-booked_at")

    serializer = AdminBookingSerializer(bookings, many=True)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )
