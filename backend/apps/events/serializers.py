from django.db import transaction
from django.db.models import Sum
from rest_framework import serializers

from .models import Event, TicketType, Artist, EventImage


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
        read_only_fields = ["id", "available_quantity"]

    def validate(self, attrs):
        price = attrs.get(
            "price",
            getattr(self.instance, "price", None)
        )

        total = attrs.get(
            "total_quantity",
            getattr(self.instance, "total_quantity", None)
        )

        if price is not None and price <= 0:
            raise serializers.ValidationError({
                "price": "Ticket price must be greater than zero."
            })

        if total is not None and total <= 0:
            raise serializers.ValidationError({
                "total_quantity": "Total quantity must be greater than zero."
            })

        return attrs


class ArtistSerializer(serializers.ModelSerializer):

    image = serializers.ImageField(read_only=True, use_url=True)

    class Meta:
        model = Artist
        fields = [
            "id",
            "name",
            "image",
        ]


class EventImageSerializer(serializers.ModelSerializer):

    image = serializers.ImageField(read_only=True, use_url=True)

    class Meta:
        model = EventImage
        fields = [
            "id",
            "image",
            "caption",
        ]


class EventSerializer(serializers.ModelSerializer):

    ticket_types = TicketTypeSerializer(
        many=True,
        required=False
    )

    poster_image = serializers.ImageField(
        required=False,
        allow_null=True
    )

    banner_image = serializers.ImageField(
        required=False,
        allow_null=True
    )

    artists = ArtistSerializer(many=True, read_only=True)

    gallery_images = EventImageSerializer(many=True, read_only=True)

    status = serializers.ChoiceField(
        choices=Event.STATUS_CHOICES,
        required=False
    )

    wizard_step = serializers.IntegerField(
        required=False,
        min_value=0,
        max_value=4
    )

    class Meta:
        model = Event
        fields = [
            "id",
            "name",
            "venue",
            "category",
            "description",
            "date",
            "poster_image",
            "banner_image",
            "status",
            "wizard_step",
            "artists",
            "gallery_images",
            "ticket_types",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_ticket_types(self, value):
        names = [ticket.get("name") for ticket in value]

        if len(names) != len(set(names)):
            raise serializers.ValidationError(
                "Duplicate ticket types are not allowed."
            )

        return value

    @transaction.atomic
    def create(self, validated_data):

        ticket_types_data = validated_data.pop(
            "ticket_types",
            []
        )

        # New events are drafts unless explicitly published.
        validated_data.setdefault("status", "DRAFT")

        event = Event.objects.create(**validated_data)

        for ticket_data in ticket_types_data:

            total = ticket_data["total_quantity"]

            TicketType.objects.create(
                event=event,
                available_quantity=total,
                **ticket_data
            )

        return event

    @transaction.atomic
    def update(self, instance, validated_data):

        ticket_types_data = validated_data.pop(
            "ticket_types",
            None
        )

        instance = Event.objects.select_for_update().get(
            pk=instance.pk
        )

        existing_tickets = {
            ticket.name: ticket
            for ticket in TicketType.objects.select_for_update().filter(
                event=instance
            )
        }

        # Update event fields.
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()

        if ticket_types_data is not None:

            for ticket_data in ticket_types_data:

                ticket_name = ticket_data["name"]
                total = ticket_data["total_quantity"]

                existing_ticket = existing_tickets.get(ticket_name)

                # Create a ticket type if it does not exist.
                if existing_ticket is None:

                    TicketType.objects.create(
                        event=instance,
                        available_quantity=total,
                        **ticket_data
                    )

                    continue

                # Count confirmed bookings.
                booked_quantity = (
                    existing_ticket.bookings.filter(
                        status="CONFIRMED"
                    ).aggregate(
                        total=Sum("quantity")
                    )["total"] or 0
                )

                # Prevent reducing quantity below confirmed bookings.
                if total < booked_quantity:
                    raise serializers.ValidationError({
                        "ticket_types": (
                            f"{ticket_name}: Total quantity cannot be "
                            f"less than {booked_quantity} confirmed "
                            "booked tickets."
                        )
                    })

                existing_ticket.price = ticket_data["price"]

                existing_ticket.total_quantity = total

                existing_ticket.available_quantity = (
                    total - booked_quantity
                )

                existing_ticket.save()

        return instance
