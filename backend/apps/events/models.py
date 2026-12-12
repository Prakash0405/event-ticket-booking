from django.db import models


class Event(models.Model):

    CATEGORY_CHOICES = [
        ("MUSIC", "Music"),
        ("SPORTS", "Sports"),
        ("WORKSHOP", "Workshop"),
        ("CONFERENCE", "Conference"),
        ("OTHER", "Other"),
    ]

    STATUS_CHOICES = [
        ("DRAFT", "Draft"),
        ("PUBLISHED", "Published"),
        ("CANCELLED", "Cancelled"),
    ]

    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=255)
    category = models.CharField(max_length=20,choices=CATEGORY_CHOICES)
    description = models.TextField(blank=True)
    date = models.DateTimeField()
    poster_image = models.ImageField(upload_to="event_posters/",blank=True,null=True)
    banner_image = models.ImageField(upload_to="event_banners/",blank=True, null=True)
    status = models.CharField(max_length=20,choices=STATUS_CHOICES,default="PUBLISHED")
    wizard_step = models.PositiveSmallIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class Artist(models.Model):
    event = models.ForeignKey(
        Event,
        on_delete=models.CASCADE,
        related_name="artists",
    )
    name = models.CharField(max_length=200)
    image = models.ImageField(upload_to="artist_images/",blank=True,null=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"{self.name} - {self.event.name}"


class EventImage(models.Model):
    event = models.ForeignKey(Event,on_delete=models.CASCADE,related_name="gallery_images")
    image = models.ImageField(upload_to="event_gallery/",blank=True,null=True)
    caption = models.CharField(max_length=255, blank=True)

    class Meta:
        ordering = ["id"]

    def __str__(self):
        return f"Gallery image - {self.event.name}"


class TicketType(models.Model):

    TICKET_CHOICES = [
        ("REGULAR", "Regular"),
        ("PREMIUM", "Premium"),
        ("VIP", "VIP"),
    ]

    event = models.ForeignKey(Event,on_delete=models.CASCADE,related_name="ticket_types")
    name = models.CharField(max_length=20, choices=TICKET_CHOICES)
    price = models.DecimalField(max_digits=10, decimal_places=2)

    total_quantity = models.PositiveIntegerField()
    available_quantity = models.PositiveIntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["event", "name"],
                name="unique_ticket_type_per_event",
            )
        ]

    def __str__(self):
        return f"{self.event.name} - {self.name}"
