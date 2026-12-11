from django.test import TestCase

# Create your tests here.

from django.contrib.auth import get_user_model

from rest_framework.test import APITestCase
from rest_framework import status

from rest_framework_simplejwt.tokens import AccessToken, RefreshToken


User = get_user_model()


class AccountsAPITest(APITestCase):

    REGISTER_URL = "/api/auth/register/"
    LOGIN_URL = "/api/auth/login/"
    ME_URL = "/api/auth/me/"

    def setUp(self):
        """Create a test user before each test."""

        self.password = "StrongPass@123"

        self.user = User.objects.create_user(
            username="testuser",
            email="test@example.com",
            password=self.password
        )

        self.access_token = str(
            RefreshToken.for_user(self.user).access_token
        )

    # ==========================================
    # REGISTRATION API TESTS
    # ==========================================

    def test_register_user_successfully(self):
        """Test successful user registration."""

        data = {
            "username": "newuser",
            "email": "new@example.com",
            "password": "StrongPass@123"
        }

        response = self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertEqual(
            response.data["message"],
            "Account created successfully."
        )

        self.assertEqual(
            response.data["user"]["username"],
            "newuser"
        )

        self.assertTrue(
            User.objects.filter(username="newuser").exists()
        )

    def test_register_missing_username(self):
        """Test registration without username."""

        data = {
            "email": "new@example.com",
            "password": "StrongPass@123"
        }

        response = self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("username", response.data)

    def test_register_missing_email(self):
        """Test registration without email."""

        data = {
            "username": "newuser",
            "password": "StrongPass@123"
        }

        response = self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

    def test_register_missing_password(self):
        """Test registration without password."""

        data = {
            "username": "newuser",
            "email": "new@example.com"
        }

        response = self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("password", response.data)

    def test_register_duplicate_username(self):
        """Test registration with an existing username."""

        data = {
            "username": "testuser",
            "email": "another@example.com",
            "password": "StrongPass@123"
        }

        response = self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_register_duplicate_email(self):
        """Test registration with an existing email."""

        data = {
            "username": "anotheruser",
            "email": "test@example.com",
            "password": "StrongPass@123"
        }

        response = self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_password_is_stored_as_hashed_value(self):
        """Test that password is not stored as plain text."""

        data = {
            "username": "passworduser",
            "email": "password@example.com",
            "password": "StrongPass@123"
        }

        self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        user = User.objects.get(username="passworduser")

        self.assertNotEqual(
            user.password,
            "StrongPass@123"
        )

        self.assertTrue(
            user.check_password("StrongPass@123")
        )

    def test_password_not_returned_in_registration_response(self):
        """Test that registration response does not expose password."""

        data = {
            "username": "responseuser",
            "email": "response@example.com",
            "password": "StrongPass@123"
        }

        response = self.client.post(
            self.REGISTER_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertNotIn("password", response.data)
        self.assertNotIn("password", response.data["user"])

    # ==========================================
    # LOGIN API TESTS
    # ==========================================

    def test_login_successfully(self):
        """Test login with valid credentials."""

        data = {
            "username": "testuser",
            "password": self.password
        }

        response = self.client.post(
            self.LOGIN_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["message"],
            "Login successful."
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

        self.assertEqual(
            response.data["user"]["username"],
            "testuser"
        )

    def test_login_missing_username(self):
        """Test login without username."""

        data = {
            "password": self.password
        }

        response = self.client.post(
            self.LOGIN_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_login_missing_password(self):
        """Test login without password."""

        data = {
            "username": "testuser"
        }

        response = self.client.post(
            self.LOGIN_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_login_invalid_username(self):
        """Test login with nonexistent username."""

        data = {
            "username": "unknownuser",
            "password": self.password
        }

        response = self.client.post(
            self.LOGIN_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_login_incorrect_password(self):
        """Test login with incorrect password."""

        data = {
            "username": "testuser",
            "password": "WrongPassword123"
        }

        response = self.client.post(
            self.LOGIN_URL,
            data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_access_token_is_valid(self):
        """Test that login returns a valid access token."""

        response = self.client.post(
            self.LOGIN_URL,
            {
                "username": "testuser",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        token = AccessToken(response.data["access"])

        self.assertEqual(
            str(token["user_id"]),
            str(self.user.pk)
        )

    def test_refresh_token_is_valid(self):
        """Test that login returns a valid refresh token."""

        response = self.client.post(
            self.LOGIN_URL,
            {
                "username": "testuser",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        token = RefreshToken(response.data["refresh"])

        self.assertEqual(
            str(token["user_id"]),
            str(self.user.pk)
        )

    def test_login_response_does_not_contain_password(self):
        """Test that login response does not expose password."""

        response = self.client.post(
            self.LOGIN_URL,
            {
                "username": "testuser",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotIn("password", response.data)
        self.assertNotIn("password", response.data["user"])

    # ==========================================
    # CURRENT USER API TESTS
    # ==========================================

    def test_authenticated_user_can_access_profile(self):
        """Test that authenticated user can access profile."""

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.access_token}"
        )

        response = self.client.get(self.ME_URL)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["id"],
            self.user.id
        )

        self.assertEqual(
            response.data["username"],
            self.user.username
        )

        self.assertEqual(
            response.data["email"],
            self.user.email
        )

    def test_unauthenticated_user_cannot_access_profile(self):
        """Test that anonymous user cannot access profile."""

        response = self.client.get(self.ME_URL)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_invalid_token_cannot_access_profile(self):
        """Test that invalid JWT token is rejected."""

        self.client.credentials(
            HTTP_AUTHORIZATION="Bearer invalid.token.value"
        )

        response = self.client.get(self.ME_URL)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_profile_does_not_expose_password(self):
        """Test that profile response does not contain password."""

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.access_token}"
        )

        response = self.client.get(self.ME_URL)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotIn("password", response.data)

    def test_profile_returns_authenticated_user_not_other_user(self):
        """Test that profile returns only the authenticated user's details."""

        other_user = User.objects.create_user(
            username="otheruser",
            email="other@example.com",
            password="OtherPass@123"
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.access_token}"
        )

        response = self.client.get(
            self.ME_URL,
            {"user_id": other_user.id}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(
            response.data["id"],
            self.user.id
        )

        self.assertNotEqual(
            response.data["id"],
            other_user.id
        )
