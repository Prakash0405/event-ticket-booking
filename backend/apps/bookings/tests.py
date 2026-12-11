from django.test import TestCase

# Create your tests here.

from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.utils import timezone

from rest_framework.test import APITestCase
from rest_framework import status

from rest_framework_simplejwt.tokens import RefreshToken

from apps.events.models import Event, TicketType
from .models import Booking


User = get_user_model()


class BookingAPITest(APITestCase):

    CREATE_BOOKING_URL = "/api/bookings/"
    MY_BOOKINGS_URL = "/api/bookings/my/"

    def setUp(self):
        """
        Create test users, event, ticket types,
        and JWT authentication tokens.
        """

        # Create first user
        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password="TestPass@123"
        )

        # Create second user
        self.other_user = User.objects.create_user(
            username="otheruser",
            email="other@example.com",
            password="OtherPass@123"
        )

        # Generate JWT tokens
        self.user_token = str(
            RefreshToken.for_user(self.user).access_token
        )

        self.other_user_token = str(
            RefreshToken.for_user(self.other_user).access_token
        )

        # Create upcoming event
        self.event = Event.objects.create(
            name="Music Festival",
            venue="Ahmedabad Stadium",
            category="MUSIC",
            description="Live music festival.",
            date=timezone.now() + timedelta(days=10)
        )

        # Create regular ticket type
        self.ticket_type = TicketType.objects.create(
            event=self.event,
            name="REGULAR",
            price=Decimal("500.00"),
            total_quantity=100,
            available_quantity=50
        )

        # Create VIP ticket type
        self.vip_ticket = TicketType.objects.create(
            event=self.event,
            name="VIP",
            price=Decimal("1500.00"),
            total_quantity=50,
            available_quantity=20
        )

    # ==========================================
    # HELPER METHODS
    # ==========================================

    def authenticate_user(self):
        """Authenticate using the first user's JWT token."""

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.user_token}"
        )

    def authenticate_other_user(self):
        """Authenticate using the second user's JWT token."""

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.other_user_token}"
        )

    def get_booking_data(self, quantity=2):
        """Return valid booking request data."""

        return {
            "ticket_type": self.ticket_type.id,
            "quantity": quantity
        }

    def create_test_booking(self, user=None, quantity=2):
        """Create a booking directly in the database."""

        if user is None:
            user = self.user

        return Booking.objects.create(
            user=user,
            ticket_type=self.ticket_type,
            quantity=quantity,
            price_per_ticket=self.ticket_type.price,
            total_price=self.ticket_type.price * quantity
        )

    # ==========================================
    # CREATE BOOKING API TESTS
    # ==========================================

    def test_user_can_create_booking(self):
        """Authenticated user should successfully create a booking."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=2),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response.data["quantity"],
            2
        )

        self.assertEqual(
            Booking.objects.count(),
            1
        )

        booking = Booking.objects.get()

        self.assertEqual(booking.user, self.user)
        self.assertEqual(booking.ticket_type, self.ticket_type)
        self.assertEqual(booking.status, "CONFIRMED")

    def test_booking_price_is_calculated_correctly(self):
        """Total price should equal ticket price multiplied by quantity."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=3),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Decimal(str(response.data["price_per_ticket"])),
            Decimal("500.00")
        )

        self.assertEqual(
            Decimal(str(response.data["total_price"])),
            Decimal("1500.00")
        )

    def test_booking_uses_database_ticket_price(self):
        """Client must not manipulate the ticket price."""

        self.authenticate_user()

        data = self.get_booking_data(quantity=2)

        # Attempt to manipulate price
        data["price_per_ticket"] = "1.00"
        data["total_price"] = "2.00"

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Decimal(str(response.data["price_per_ticket"])),
            Decimal("500.00")
        )

        self.assertEqual(
            Decimal(str(response.data["total_price"])),
            Decimal("1000.00")
        )

    def test_booking_decreases_available_quantity(self):
        """Available ticket quantity should decrease after booking."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=5),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.ticket_type.refresh_from_db()

        self.assertEqual(
            self.ticket_type.available_quantity,
            45
        )

    def test_booking_all_available_tickets(self):
        """User should be able to book all remaining tickets."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=50),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.ticket_type.refresh_from_db()

        self.assertEqual(
            self.ticket_type.available_quantity,
            0
        )

    def test_booking_quantity_cannot_be_zero(self):
        """Booking quantity must be at least one."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=0),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            Booking.objects.count(),
            0
        )

    def test_booking_quantity_cannot_be_negative(self):
        """Negative booking quantity should be rejected."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=-5),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            Booking.objects.count(),
            0
        )

    def test_booking_quantity_cannot_exceed_availability(self):
        """User cannot book more tickets than available."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=60),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            response.data["error"],
            "Not enough tickets available."
        )

        self.ticket_type.refresh_from_db()

        self.assertEqual(
            self.ticket_type.available_quantity,
            50
        )

        self.assertEqual(
            Booking.objects.count(),
            0
        )

    def test_booking_with_invalid_ticket_type(self):
        """Invalid ticket type ID should be rejected."""

        self.authenticate_user()

        data = {
            "ticket_type": 99999,
            "quantity": 2
        }

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_booking_without_ticket_type(self):
        """Booking should fail without ticket type."""

        self.authenticate_user()

        data = {
            "quantity": 2
        }

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_booking_without_quantity(self):
        """Booking should fail without quantity."""

        self.authenticate_user()

        data = {
            "ticket_type": self.ticket_type.id
        }

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_anonymous_user_cannot_create_booking(self):
        """Anonymous users cannot create bookings."""

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertEqual(
            Booking.objects.count(),
            0
        )

    def test_booking_past_event_is_not_allowed(self):
        """Users cannot book tickets for past events."""

        self.authenticate_user()

        self.event.date = timezone.now() - timedelta(days=1)
        self.event.save()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            self.get_booking_data(quantity=2),
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            response.data["error"],
            "Cannot book tickets for past events."
        )

        self.ticket_type.refresh_from_db()

        self.assertEqual(
            self.ticket_type.available_quantity,
            50
        )

        self.assertEqual(
            Booking.objects.count(),
            0
        )

    def test_booking_with_vip_ticket(self):
        """User should be able to book VIP tickets."""

        self.authenticate_user()

        response = self.client.post(
            self.CREATE_BOOKING_URL,
            {
                "ticket_type": self.vip_ticket.id,
                "quantity": 2
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            Decimal(str(response.data["total_price"])),
            Decimal("3000.00")
        )

        self.vip_ticket.refresh_from_db()

        self.assertEqual(
            self.vip_ticket.available_quantity,
            18
        )

    # ==========================================
    # MY BOOKINGS API TESTS
    # ==========================================

    def test_authenticated_user_can_view_bookings(self):
        """Authenticated user should view their bookings."""

        self.authenticate_user()

        booking = self.create_test_booking()

        response = self.client.get(
            self.MY_BOOKINGS_URL
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data),
            1
        )

        self.assertEqual(
            response.data[0]["id"],
            booking.id
        )

    def test_user_can_only_view_own_bookings(self):
        """Users should not see bookings belonging to others."""

        self.create_test_booking(user=self.user)

        self.create_test_booking(user=self.other_user)

        self.authenticate_user()

        response = self.client.get(
            self.MY_BOOKINGS_URL
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data),
            1
        )

        self.assertEqual(
            response.data[0]["ticket_type"],
            self.ticket_type.id
        )

        self.assertEqual(
            Booking.objects.filter(user=self.user).count(),
            1
        )

    def test_user_with_no_bookings_gets_empty_list(self):
        """User without bookings should receive an empty list."""

        self.authenticate_user()

        response = self.client.get(
            self.MY_BOOKINGS_URL
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data,
            []
        )

    def test_anonymous_user_cannot_view_bookings(self):
        """Anonymous users cannot access their bookings."""

        response = self.client.get(
            self.MY_BOOKINGS_URL
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_other_user_sees_only_their_own_bookings(self):
        """Second user should see only their own bookings."""

        self.create_test_booking(user=self.user)

        other_booking = self.create_test_booking(
            user=self.other_user
        )

        self.authenticate_other_user()

        response = self.client.get(
            self.MY_BOOKINGS_URL
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data),
            1
        )

        self.assertEqual(
            response.data[0]["id"],
            other_booking.id
        )

    # ==========================================
    # CANCEL BOOKING API TESTS
    # ==========================================

    def test_user_can_cancel_booking(self):
        """User should successfully cancel their booking."""

        self.authenticate_user()

        booking = self.create_test_booking(quantity=5)

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["message"],
            "Booking cancelled successfully."
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            "CANCELLED"
        )

    def test_cancel_booking_restores_ticket_quantity(self):
        """Cancelled booking should restore available tickets."""

        self.authenticate_user()

        booking = self.create_test_booking(quantity=5)

        # Simulate inventory already reduced by booking
        self.ticket_type.available_quantity = 45
        self.ticket_type.save()

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.ticket_type.refresh_from_db()

        self.assertEqual(
            self.ticket_type.available_quantity,
            50
        )

    def test_cancel_booking_changes_status(self):
        """Booking status should become CANCELLED."""

        self.authenticate_user()

        booking = self.create_test_booking(quantity=2)

        self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            "CANCELLED"
        )

    def test_already_cancelled_booking_cannot_be_cancelled_again(self):
        """Repeated cancellation should be rejected."""

        self.authenticate_user()

        booking = self.create_test_booking(quantity=5)

        self.ticket_type.available_quantity = 45
        self.ticket_type.save()

        first_response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_200_OK
        )

        self.ticket_type.refresh_from_db()
        quantity_after_first_cancel = (
            self.ticket_type.available_quantity
        )

        second_response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            second_response.data["error"],
            "This booking is already cancelled."
        )

        self.ticket_type.refresh_from_db()

        self.assertEqual(
            self.ticket_type.available_quantity,
            quantity_after_first_cancel
        )

    def test_user_cannot_cancel_another_users_booking(self):
        """User cannot cancel a booking belonging to another user."""

        booking = self.create_test_booking(
            user=self.other_user,
            quantity=5
        )

        self.authenticate_user()

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            "CONFIRMED"
        )

    def test_cancel_booking_after_event_started_is_not_allowed(self):
        """User cannot cancel booking after event has started."""

        self.authenticate_user()

        booking = self.create_test_booking(quantity=5)

        self.event.date = timezone.now() - timedelta(hours=1)
        self.event.save()

        self.ticket_type.available_quantity = 45
        self.ticket_type.save()

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            response.data["error"],
            "Cannot cancel booking after the event has started."
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            "CONFIRMED"
        )

        self.ticket_type.refresh_from_db()

        self.assertEqual(
            self.ticket_type.available_quantity,
            45
        )

    def test_cancel_nonexistent_booking(self):
        """Cancelling nonexistent booking should return 404."""

        self.authenticate_user()

        response = self.client.post(
            "/api/bookings/99999/cancel/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_404_NOT_FOUND
        )

    def test_anonymous_user_cannot_cancel_booking(self):
        """Anonymous users cannot cancel bookings."""

        booking = self.create_test_booking()

        response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        booking.refresh_from_db()

        self.assertEqual(
            booking.status,
            "CONFIRMED"
        )

    def test_cancelled_booking_remains_in_my_bookings(self):
        """Cancelled bookings should remain visible in booking history."""

        self.authenticate_user()

        booking = self.create_test_booking(quantity=2)

        self.ticket_type.available_quantity = 48
        self.ticket_type.save()

        cancel_response = self.client.post(
            f"/api/bookings/{booking.id}/cancel/"
        )

        self.assertEqual(
            cancel_response.status_code,
            status.HTTP_200_OK
        )

        response = self.client.get(
            self.MY_BOOKINGS_URL
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            len(response.data),
            1
        )

        self.assertEqual(
            response.data[0]["status"],
            "CANCELLED"
        )
