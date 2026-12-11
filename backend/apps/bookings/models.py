from django.db import models
from django.conf import settings
from apps.events.models import TicketType

# Create your models here.

class Booking(models.Model):

    STATUS_CHOICES = [
        ("CONFIRMED", "Confirmed"),
        ("CANCELLED", "Cancelled"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="bookings")
    ticket_type = models.ForeignKey(TicketType,on_delete=models.PROTECT,related_name="bookings")
    quantity = models.PositiveIntegerField()
    price_per_ticket = models.DecimalField(max_digits=10,decimal_places=2)
    total_price = models.DecimalField(max_digits=10,decimal_places=2)
    status = models.CharField(max_length=20,choices=STATUS_CHOICES,default="CONFIRMED")
    booked_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.username} - {self.ticket_type}"