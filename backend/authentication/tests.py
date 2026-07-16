from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import AccessToken

User = get_user_model()

class AuthenticationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.username = "test_user"
        self.email = "test@example.com"
        self.password = "password123"

    def test_create_user_with_role(self):
        """Verify that a user is created with the correct role default and overrides."""
        user1 = User.objects.create_user(
            username="cust", email="c@ex.com", password=self.password, role="CUSTOMER"
        )
        user2 = User.objects.create_user(
            username="agent", email="a@ex.com", password=self.password, role="AGENT"
        )
        
        self.assertEqual(user1.role, "CUSTOMER")
        self.assertEqual(user2.role, "AGENT")

    def test_custom_token_claims(self):
        """Verify custom claims (role, username, email) are embedded in simple JWT payload."""
        user = User.objects.create_user(
            username=self.username,
            email=self.email,
            password=self.password,
            role="AGENT"
        )
        
        # Authenticate and get JWT
        response = self.client.post('/api/auth/login/', {
            'username': self.username,
            'password': self.password
        })
        self.assertEqual(response.status_code, 200)
        access_token_str = response.data['access']
        
        # Decode and assert claims
        token = AccessToken(access_token_str)
        self.assertEqual(token['username'], self.username)
        self.assertEqual(token['email'], self.email)
        self.assertEqual(token['role'], "AGENT")

    def test_unauthenticated_access_blocked(self):
        """Verify that unauthenticated API requests are blocked."""
        response = self.client.get('/api/tickets/')
        self.assertEqual(response.status_code, 401)
