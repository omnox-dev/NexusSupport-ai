from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from tickets.models import Ticket, TicketMessage, AuditLog, Notification

User = get_user_model()

class TicketAPITests(TestCase):
    def setUp(self):
        self.client = APIClient()
        
        # Seed users
        self.customer = User.objects.create_user(
            username="customer_user", email="cust@test.com", password="pwd", role="CUSTOMER"
        )
        self.agent = User.objects.create_user(
            username="agent_user", email="agent@test.com", password="pwd", role="AGENT"
        )
        
        # Get JWT tokens
        self.customer_token = self.get_jwt_token("customer_user", "pwd")
        self.agent_token = self.get_jwt_token("agent_user", "pwd")

    def get_jwt_token(self, username, password):
        response = self.client.post('/api/auth/login/', {'username': username, 'password': password})
        return response.data['access']

    def set_auth(self, token):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')

    def test_customer_ticket_creation_and_ai_parsing(self):
        """Verify ticket creation by customer automatically runs sentiment and summary analysis."""
        self.set_auth(self.customer_token)
        
        # Creating a ticket with a keyword that triggers 'ANGRY' sentiment in rules engine
        ticket_data = {
            "title": "Terrible service double billing charge error",
            "description": "I hate this bug! You charged me twice on my credit card invoice. I need a refund immediately.",
            "category": "BILLING",
            "priority": "HIGH"
        }
        response = self.client.post('/api/tickets/', ticket_data)
        self.assertEqual(response.status_code, 201)
        
        ticket_id = response.data['id']
        ticket = Ticket.objects.get(id=ticket_id)
        
        # Verify AI automatic parsing ran
        self.assertEqual(ticket.customer_sentiment, "ANGRY")
        self.assertNotEqual(ticket.ai_summary, "")
        self.assertEqual(ticket.customer, self.customer)

    def test_rbac_restrictions_on_claiming_tickets(self):
        """Verify customers cannot assign/claim tickets or access dashboard analytics."""
        # Create a ticket
        ticket = Ticket.objects.create(
            title="General question",
            description="How do I change email?",
            customer=self.customer
        )

        # 1. Customer tries to claim - should fail or be blocked by permissions
        self.set_auth(self.customer_token)
        claim_response = self.client.post(f'/api/tickets/{ticket.id}/assign_to_me/')
        self.assertEqual(claim_response.status_code, 403) # Forbidden for customers
        
        # Customer tries to fetch analytics - should fail
        analytics_response = self.client.get('/api/analytics/')
        self.assertEqual(analytics_response.status_code, 403)

        # 2. Agent claims - should succeed
        self.set_auth(self.agent_token)
        claim_response = self.client.post(f'/api/tickets/{ticket.id}/assign_to_me/')
        self.assertEqual(claim_response.status_code, 200)
        
        ticket.refresh_from_db()
        self.assertEqual(ticket.assigned_agent, self.agent)
        self.assertEqual(ticket.status, "IN_PROGRESS")

    def test_internal_note_visibility(self):
        """Verify internal notes are invisible to customers but visible to agents."""
        ticket = Ticket.objects.create(
            title="Bug query",
            description="Slow page loads",
            customer=self.customer,
            assigned_agent=self.agent
        )
        
        # Post customer message
        TicketMessage.objects.create(ticket=ticket, sender=self.customer, content="Still slow.")
        
        # Post agent internal note
        TicketMessage.objects.create(
            ticket=ticket, sender=self.agent, content="Investigating slow database index query.", is_internal_note=True
        )

        # Customer view - should only see 1 message (the customer reply)
        self.set_auth(self.customer_token)
        response = self.client.get(f'/api/tickets/{ticket.id}/')
        self.assertEqual(len(response.data['messages']), 1)

        # Agent view - should see both messages
        self.set_auth(self.agent_token)
        response = self.client.get(f'/api/tickets/{ticket.id}/')
        self.assertEqual(len(response.data['messages']), 2)
