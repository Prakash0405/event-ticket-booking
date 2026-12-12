from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):
    event_name = serializers.CharField(
        source="ticket_type.event.name",
        read_only=True
    )

    event_date = serializers.DateTimeField(
        source="ticket_type.event.date",
        read_only=True
    )

    event_venue = serializers.CharField(
        source="ticket_type.event.venue",
        read_only=True
    )

    event_poster_image = serializers.SerializerMethodField()

    ticket_type_name = serializers.CharField(
        source="ticket_type.name",
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            "id",
            "ticket_type",
            "event_name",
            "event_date",
            "event_venue",
            "event_poster_image",
            "ticket_type_name",
            "quantity",
            "price_per_ticket",
            "total_price",
            "status",
            "booked_at",
        ]

        read_only_fields = [
            "id",
            "price_per_ticket",
            "total_price",
            "status",
            "booked_at",
        ]

    def get_event_poster_image(self, obj):
        poster = obj.ticket_type.event.poster_image

        if poster:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(poster.url)
            return poster.url

        return None

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Booking quantity must be at least 1."
            )

        return value


class AdminBookingSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    event_name = serializers.CharField(
        source="ticket_type.event.name",
        read_only=True
    )

    ticket_type_name = serializers.CharField(
        source="ticket_type.name",
        read_only=True
    )

    event_date = serializers.DateTimeField(
        source="ticket_type.event.date",
        read_only=True
    )

    class Meta:
        model = Booking
        fields = [
            "id",
            "username",
            "email",
            "event_name",
            "ticket_type_name",
            "event_date",
            "quantity",
            "price_per_ticket",
            "total_price",
            "status",
            "booked_at",
        ]
