from django.test import TestCase

# Create your tests here.

from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.utils import timezone

from rest_framework.test import APITestCase
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken

from .models import Event, TicketType


User = get_user_model()


class EventsAPITest(APITestCase):

    EVENT_LIST_URL = "/api/events/"
    EVENT_CREATE_URL = "/api/events/create/"

    def setUp(self):
        """
        Create admin, regular user, and sample events
        before each test.
        """

        self.admin = User.objects.create_user(
            username="adminuser",
            email="admin@example.com",
            password="AdminPass@123",
            is_staff=True
        )

        self.normal_user = User.objects.create_user(
            username="normaluser",
            email="normal@example.com",
            password="UserPass@123",
            is_staff=False
        )

        self.admin_token = str(
            RefreshToken.for_user(self.admin).access_token
        )

        self.user_token = str(
            RefreshToken.for_user(self.normal_user).access_token
        )

        self.future_date = timezone.now() + timedelta(days=10)

        self.event = Event.objects.create(
            name="Music Festival",
            venue="Ahmedabad Stadium",
            category="MUSIC",
            description="A live music festival.",
            date=self.future_date
        )

        self.ticket = TicketType.objects.create(
            event=self.event,
            name="REGULAR",
            price=Decimal("500.00"),
            total_quantity=100,
            available_quantity=80
        )

        self.premium_ticket = TicketType.objects.create(
            event=self.event,
            name="VIP",
            price=Decimal("1500.00"),
            total_quantity=50,
            available_quantity=40
        )

        self.past_event = Event.objects.create(
            name="Old Concert",
            venue="Old Stadium",
            category="MUSIC",
            description="Past event.",
            date=timezone.now() - timedelta(days=10)
        )

        self.past_ticket = TicketType.objects.create(
            event=self.past_event,
            name="REGULAR",
            price=Decimal("300.00"),
            total_quantity=100,
            available_quantity=50
        )

    # ==========================================
    # HELPER METHODS
    # ==========================================

    def authenticate_admin(self):
        """Authenticate as admin using JWT."""

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.admin_token}"
        )

    def authenticate_user(self):
        """Authenticate as regular user using JWT."""

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.user_token}"
        )

    def get_event_data(self):
        """Return valid event creation data."""

        return {
            "name": "Tech Conference",
            "venue": "Convention Center",
            "category": "CONFERENCE",
            "description": "Technology conference.",
            "date": (
                timezone.now() + timedelta(days=20)
            ).isoformat(),
            "ticket_types": [
                {
                    "name": "REGULAR",
                    "price": "500.00",
                    "total_quantity": 100,
                    "available_quantity": 100
                },
                {
                    "name": "VIP",
                    "price": "1500.00",
                    "total_quantity": 50,
                    "available_quantity": 50
                }
            ]
        }

    # ==========================================
    # EVENT LIST API TESTS
    # ==========================================

    def test_list_upcoming_events(self):
        """Only upcoming events should be returned."""

        response = self.client.get(self.EVENT_LIST_URL)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        event_ids = [event["id"] for event in response.data]

        self.assertIn(self.event.id, event_ids)
        self.assertNotIn(self.past_event.id, event_ids)

    def test_list_events_by_search_name(self):
        """Search events by event name."""

        response = self.client.get(
            self.EVENT_LIST_URL,
            {"search": "Music Festival"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["name"],
            "Music Festival"
        )

    def test_list_events_by_search_venue(self):
        """Search events by venue."""

        response = self.client.get(
            self.EVENT_LIST_URL,
            {"search": "Ahmedabad"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

    def test_list_events_by_search_category(self):
        """Search events by category."""

        response = self.client.get(
            self.EVENT_LIST_URL,
            {"search": "MUSIC"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

    def test_filter_events_by_date(self):
        """Filter events using event date."""

        response = self.client.get(
            self.EVENT_LIST_URL,
            {
                "date": self.future_date.date().isoformat()
            }
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]["id"],
            self.event.id
        )

    def test_filter_events_by_min_price(self):
        """Filter events by minimum ticket price."""

        response = self.client.get(
            self.EVENT_LIST_URL,
            {"min_price": "1000"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        event_ids = [event["id"] for event in response.data]

        self.assertIn(self.event.id, event_ids)

    def test_filter_events_by_max_price(self):
        """Filter events by maximum ticket price."""

        response = self.client.get(
            self.EVENT_LIST_URL,
            {"max_price": "600"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        event_ids = [event["id"] for event in response.data]

        self.assertIn(self.event.id, event_ids)

    def test_sort_events_by_lowest_price(self):
        """Sort events by lowest ticket price."""

        second_event = Event.objects.create(
            name="Sports Event",
            venue="Sports Ground",
            category="SPORTS",
            description="Sports event.",
            date=timezone.now() + timedelta(days=15)
        )

        TicketType.objects.create(
            event=second_event,
            name="REGULAR",
            price=Decimal("200.00"),
            total_quantity=100,
            available_quantity=100
        )

        response = self.client.get(
            self.EVENT_LIST_URL,
            {"sort_by": "price_low"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data[0]["id"],
            second_event.id
        )

    def test_sort_events_by_highest_price(self):
        """Sort events by highest ticket price."""

        second_event = Event.objects.create(
            name="Sports Event",
            venue="Sports Ground",
            category="SPORTS",
            description="Sports event.",
            date=timezone.now() + timedelta(days=15)
        )

        TicketType.objects.create(
            event=second_event,
            name="REGULAR",
            price=Decimal("200.00"),
            total_quantity=100,
            available_quantity=100
        )

        response = self.client.get(
            self.EVENT_LIST_URL,
            {"sort_by": "price_high"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data[0]["id"],
            self.event.id
        )

    # ==========================================
    # EVENT DETAIL API TESTS
    # ==========================================

    def test_get_event_details_successfully(self):
        """Retrieve event details using event ID."""

        response = self.client.get(
            f"/api/events/{self.event.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["name"],
            "Music Festival"
        )

        self.assertEqual(
            response.data["venue"],
            "Ahmedabad Stadium"
        )

        self.assertEqual(
            response.data["category"],
            "MUSIC"
        )

        self.assertIn("ticket_types", response.data)

        self.assertEqual(
            len(response.data["ticket_types"]),
            2
        )

    def test_get_event_details_not_found(self):
        """Return 404 when event does not exist."""

        response = self.client.get(
            "/api/events/99999/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_event_detail_is_public(self):
        """Anonymous users should access event details."""

        response = self.client.get(
            f"/api/events/{self.event.id}/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    # ==========================================
    # EVENT CREATE API TESTS
    # ==========================================

    def test_admin_can_create_event(self):
        """Admin should successfully create an event."""

        self.authenticate_admin()

        response = self.client.post(
            self.EVENT_CREATE_URL,
            self.get_event_data(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response.data["name"],
            "Tech Conference"
        )

        self.assertEqual(
            len(response.data["ticket_types"]),
            2
        )

        self.assertTrue(
            Event.objects.filter(
                name="Tech Conference"
            ).exists()
        )

    def test_create_event_creates_ticket_types(self):
        """Creating an event should also create nested ticket types."""

        self.authenticate_admin()

        response = self.client.post(
            self.EVENT_CREATE_URL,
            self.get_event_data(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        event = Event.objects.get(
            name="Tech Conference"
        )

        self.assertEqual(
            event.ticket_types.count(),
            2
        )

    def test_anonymous_user_cannot_create_event(self):
        """Anonymous users should not create events."""

        response = self.client.post(
            self.EVENT_CREATE_URL,
            self.get_event_data(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_normal_user_cannot_create_event(self):
        """Regular users should not create events."""

        self.authenticate_user()

        response = self.client.post(
            self.EVENT_CREATE_URL,
            self.get_event_data(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.assertEqual(
            response.data["error"],
            "Admin access required."
        )

    def test_create_event_missing_required_field(self):
        """Event creation should fail without required fields."""

        self.authenticate_admin()

        data = self.get_event_data()
        del data["name"]

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_create_event_invalid_category(self):
        """Invalid event category should be rejected."""

        self.authenticate_admin()

        data = self.get_event_data()
        data["category"] = "INVALID"

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_create_event_without_ticket_types(self):
        """Ticket types are required during event creation."""

        self.authenticate_admin()

        data = self.get_event_data()
        del data["ticket_types"]

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_create_event_invalid_ticket_price(self):
        """Ticket price must be greater than zero."""

        self.authenticate_admin()

        data = self.get_event_data()
        data["ticket_types"][0]["price"] = "0.00"

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    # ==========================================
    # EVENT UPDATE API TESTS
    # ==========================================

    def test_admin_can_update_event_using_put(self):
        """Admin should update the complete event using PUT."""

        self.authenticate_admin()

        data = {
            "name": "Updated Music Festival",
            "venue": "New Stadium",
            "category": "MUSIC",
            "description": "Updated event description.",
            "date": (
                timezone.now() + timedelta(days=30)
            ).isoformat(),
            "ticket_types": [
                {
                    "name": "REGULAR",
                    "price": "600.00",
                    "total_quantity": 100,
                    "available_quantity": 80
                }
            ]
        }

        response = self.client.put(
            f"/api/events/{self.event.id}/update/",
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.event.refresh_from_db()

        self.assertEqual(
            self.event.name,
            "Updated Music Festival"
        )

    def test_admin_can_update_event_using_patch(self):
        """Admin should update selected event fields using PATCH."""

        self.authenticate_admin()

        data = {
            "name": "Updated Festival"
        }

        response = self.client.patch(
            f"/api/events/{self.event.id}/update/",
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.event.refresh_from_db()

        self.assertEqual(
            self.event.name,
            "Updated Festival"
        )

    def test_normal_user_cannot_update_event(self):
        """Regular users should not update events."""

        self.authenticate_user()

        response = self.client.patch(
            f"/api/events/{self.event.id}/update/",
            {"name": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_anonymous_user_cannot_update_event(self):
        """Anonymous users should not update events."""

        response = self.client.patch(
            f"/api/events/{self.event.id}/update/",
            {"name": "Unauthorized Update"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_update_nonexistent_event(self):
        """Updating nonexistent event should return 404."""

        self.authenticate_admin()

        response = self.client.patch(
            "/api/events/99999/update/",
            {"name": "Updated Event"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_update_event_invalid_category(self):
        """Invalid category should not be accepted during update."""

        self.authenticate_admin()

        response = self.client.patch(
            f"/api/events/{self.event.id}/update/",
            {"category": "INVALID"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_put_update_missing_required_fields(self):
        """PUT should require all mandatory event fields."""

        self.authenticate_admin()

        response = self.client.put(
            f"/api/events/{self.event.id}/update/",
            {
                "name": "Incomplete Event"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_patch_update_invalid_ticket_price(self):
        """PATCH should reject a ticket price of zero."""

        self.authenticate_admin()

        response = self.client.patch(
            f"/api/events/{self.event.id}/update/",
            {
                "ticket_types": [
                    {
                        "name": "REGULAR",
                        "price": "0.00",
                        "total_quantity": 100,
                        "available_quantity": 80
                    }
                ]
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    # ==========================================
    # EVENT DELETE API TESTS
    # ==========================================

    def test_admin_can_delete_event(self):
        """Admin should successfully delete an event."""

        self.authenticate_admin()

        response = self.client.delete(
            f"/api/events/{self.event.id}/delete/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            Event.objects.filter(
                id=self.event.id
            ).exists()
        )

    def test_delete_event_also_deletes_ticket_types(self):
        """Deleting an event should delete related ticket types."""

        self.authenticate_admin()

        event_id = self.event.id

        self.assertEqual(
            TicketType.objects.filter(
                event_id=event_id
            ).count(),
            2
        )

        response = self.client.delete(
            f"/api/events/{event_id}/delete/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_204_NO_CONTENT
        )

        self.assertFalse(
            TicketType.objects.filter(
                event_id=event_id
            ).exists()
        )

    def test_normal_user_cannot_delete_event(self):
        """Regular users should not delete events."""

        self.authenticate_user()

        response = self.client.delete(
            f"/api/events/{self.event.id}/delete/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_anonymous_user_cannot_delete_event(self):
        """Anonymous users should not delete events."""

        response = self.client.delete(
            f"/api/events/{self.event.id}/delete/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_delete_nonexistent_event(self):
        """Deleting nonexistent event should return 404."""

        self.authenticate_admin()

        response = self.client.delete(
            "/api/events/99999/delete/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    # ==========================================
    # TICKET TYPE VALIDATION TESTS
    # ==========================================

    def test_ticket_price_cannot_be_zero(self):
        """Ticket price must be greater than zero."""

        self.authenticate_admin()

        data = self.get_event_data()
        data["ticket_types"][0]["price"] = "0.00"

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_ticket_price_cannot_be_negative(self):
        """Negative ticket prices should be rejected."""

        self.authenticate_admin()

        data = self.get_event_data()
        data["ticket_types"][0]["price"] = "-100.00"

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_ticket_total_quantity_cannot_be_zero(self):
        """Total ticket quantity must be greater than zero."""

        self.authenticate_admin()

        data = self.get_event_data()
        data["ticket_types"][0]["total_quantity"] = 0
        data["ticket_types"][0]["available_quantity"] = 0

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_available_quantity_cannot_exceed_total_quantity(self):
        """Available quantity cannot exceed total quantity."""

        self.authenticate_admin()

        data = self.get_event_data()
        data["ticket_types"][0]["total_quantity"] = 50
        data["ticket_types"][0]["available_quantity"] = 100

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_invalid_ticket_type_name(self):
        """Invalid ticket type should be rejected."""

        self.authenticate_admin()

        data = self.get_event_data()
        data["ticket_types"][0]["name"] = "INVALID"

        response = self.client.post(
            self.EVENT_CREATE_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )
