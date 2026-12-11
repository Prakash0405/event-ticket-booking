from rest_framework import serializers
from .models import Booking


class BookingSerializer(serializers.ModelSerializer):

    class Meta:
        model = Booking
        fields = [
            "id",
            "ticket_type",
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

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Booking quantity must be at least 1."
            )

        return value
