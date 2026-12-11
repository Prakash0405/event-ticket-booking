from rest_framework import serializers
from .models import Event, TicketType

from django.db import transaction


class TicketTypeSerializer(serializers.ModelSerializer):

    class Meta:
        model = TicketType
        fields = [
            "id",
            "name",
            "price",
            "total_quantity",
            "available_quantity",
        ]
        read_only_fields = ["id"]

    def validate(self, attrs):
        total = attrs.get("total_quantity",
            getattr(self.instance, "total_quantity", None)
        )

        available = attrs.get(
            "available_quantity",
            getattr(self.instance, "available_quantity", None)
        )

        price = attrs.get(
            "price",
            getattr(self.instance, "price", None)
        )

        if price is not None and price <= 0:
            raise serializers.ValidationError(
                {"price": "Ticket price must be greater than zero."}
            )

        if total is not None and total <= 0:
            raise serializers.ValidationError(
                {"total_quantity": "Total quantity must be greater than zero."}
            )

        if total is not None and available is not None and available > total:
            raise serializers.ValidationError(
                {"available_quantity": "Available quantity cannot exceed total quantity."}
            )

        return attrs


class EventSerializer(serializers.ModelSerializer):

    ticket_types = TicketTypeSerializer(many=True)

    class Meta:
        model = Event
        fields = [
            "id",
            "name",
            "venue",
            "category",
            "description",
            "date",
            "ticket_types",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def create(self, validated_data):
        ticket_types_data = validated_data.pop("ticket_types")

        event = Event.objects.create(**validated_data)

        for ticket_data in ticket_types_data:
            TicketType.objects.create(event=event,**ticket_data)

        return event

    @transaction.atomic
    def update(self, instance, validated_data):

        ticket_types_data = validated_data.pop(
            "ticket_types",
            None
        )

        # Update event fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        # Replace ticket types only when provided
        if ticket_types_data is not None:

            instance.ticket_types.all().delete()

            for ticket_data in ticket_types_data:
                TicketType.objects.create(
                    event=instance,
                    **ticket_data
                )

        return instance