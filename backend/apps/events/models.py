from django.db import models

# Create your models here.


class Event(models.Model):

    CATEGORY_CHOICES = [
        ("MUSIC", "Music"),
        ("SPORTS", "Sports"),
        ("WORKSHOP", "Workshop"),
        ("CONFERENCE", "Conference"),
        ("OTHER", "Other"),
    ]

    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=255)
    category = models.CharField(max_length=20,choices=CATEGORY_CHOICES)
    description = models.TextField(blank=True)
    date = models.DateTimeField()

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class TicketType(models.Model):

    TICKET_CHOICES = [
        ("REGULAR", "Regular"),
        ("PREMIUM", "Premium"),
        ("VIP", "VIP"),
    ]

    event = models.ForeignKey(Event,on_delete=models.CASCADE,related_name="ticket_types")
    name = models.CharField(max_length=20,choices=TICKET_CHOICES)
    price = models.DecimalField(max_digits=10,decimal_places=2)

    total_quantity = models.PositiveIntegerField()
    available_quantity = models.PositiveIntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["event", "name"],name="unique_ticket_type_per_event")
        ]

    def __str__(self):
        return f"{self.event.name} - {self.name}"