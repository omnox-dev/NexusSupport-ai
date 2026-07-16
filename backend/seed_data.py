import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'nexus_support.settings')
django.setup()

from django.contrib.auth import get_user_model
from tickets.models import Ticket, TicketMessage, AuditLog, Notification

User = get_user_model()

def seed():
    print("Deleting old data...")
    User.objects.all().delete()
    Ticket.objects.all().delete()
    TicketMessage.objects.all().delete()
    AuditLog.objects.all().delete()
    Notification.objects.all().delete()

    print("Seeding Users...")
    
    # Create Admin
    admin = User.objects.create_superuser(
        username='admin',
        email='admin@nexus.ai',
        password='admin123',
        role='ADMIN',
        first_name='Sarah',
        last_name='Connor'
    )
    
    # Create Agents
    agent1 = User.objects.create_user(
        username='agent_john',
        email='john.doe@nexus.ai',
        password='agent123',
        role='AGENT',
        first_name='John',
        last_name='Doe'
    )
    agent2 = User.objects.create_user(
        username='agent_emma',
        email='emma.watson@nexus.ai',
        password='agent123',
        role='AGENT',
        first_name='Emma',
        last_name='Watson'
    )
    
    # Create Customers
    customer1 = User.objects.create_user(
        username='cust_neha',
        email='neha@gmail.com',
        password='cust123',
        role='CUSTOMER',
        first_name='Neha',
        last_name='Sharma'
    )
    customer2 = User.objects.create_user(
        username='cust_alex',
        email='alex@corp.com',
        password='cust123',
        role='CUSTOMER',
        first_name='Alex',
        last_name='Smith'
    )

    print("Seeding Tickets...")

    # Ticket 1: Angry Billing Query
    t1 = Ticket.objects.create(
        title="Double Charge on Credit Card (Invoice #9822)",
        description="I was charged twice on my card for the subscription billing on July 10th. I see two charges of ₹3,999. Please refund the duplicate transaction immediately.",
        category="BILLING",
        priority="HIGH",
        status="IN_PROGRESS",
        customer=customer1,
        assigned_agent=agent1,
        customer_sentiment="ANGRY",
        ai_summary="Customer reports being double-charged ₹3,999 on July 10th for Invoice #9822 and demands immediate refund."
    )
    
    # Messages for Ticket 1
    TicketMessage.objects.create(
        ticket=t1,
        sender=customer1,
        content="I was charged twice on my card for the subscription billing on July 10th. I see two charges of ₹3,999. Please refund the duplicate transaction immediately.",
        created_at=django.utils.timezone.now() - django.utils.timezone.timedelta(hours=2)
    )
    TicketMessage.objects.create(
        ticket=t1,
        sender=agent1,
        content="Hello Neha, I apologize for the billing issue. I am reviewing our gateway logs to locate the duplicate charge right now.",
        created_at=django.utils.timezone.now() - django.utils.timezone.timedelta(hours=1.8)
    )
    # Agent Internal Note
    TicketMessage.objects.create(
        ticket=t1,
        sender=agent1,
        content="Checked Stripe logs. Charge ch_398a272 and ch_398a273 were both processed within 4 seconds. Looks like a double submission API bug. Refunding transaction ch_398a273.",
        is_internal_note=True,
        created_at=django.utils.timezone.now() - django.utils.timezone.timedelta(hours=1.5)
    )

    # Audits for Ticket 1
    AuditLog.objects.create(
        ticket=t1,
        actor=customer1,
        action="TICKET_CREATED",
        details={"title": t1.title, "category": t1.category, "priority": t1.priority}
    )
    AuditLog.objects.create(
        ticket=t1,
        actor=agent1,
        action="TICKET_ASSIGNED",
        details={"previous_agent": "None", "new_agent": "agent_john"}
    )
    AuditLog.objects.create(
        ticket=t1,
        actor=agent1,
        action="INTERNAL_NOTE_ADDED",
        details={"preview": "Checked Stripe logs..."}
    )

    # Ticket 2: Technical issue
    t2 = Ticket.objects.create(
        title="Webhooks returning 500 error on batch events",
        description="We are experiencing intermittent 500 errors from your webhook delivery endpoint when we sync large batches of user accounts (around 500 events). This disrupts our downstream sync.",
        category="TECHNICAL",
        priority="HIGH",
        status="OPEN",
        customer=customer2,
        customer_sentiment="FRUSTRATED",
        ai_summary="Customer's batch sync is failing due to webhook dispatcher returning intermittent 500 server errors."
    )
    
    TicketMessage.objects.create(
        ticket=t2,
        sender=customer2,
        content="We are experiencing intermittent 500 errors from your webhook delivery endpoint when we sync large batches of user accounts (around 500 events). This disrupts our downstream sync.",
        created_at=django.utils.timezone.now() - django.utils.timezone.timedelta(hours=5)
    )

    AuditLog.objects.create(
        ticket=t2,
        actor=customer2,
        action="TICKET_CREATED",
        details={"title": t2.title, "category": t2.category, "priority": t2.priority}
    )

    # Ticket 3: Solved inquiry
    t3 = Ticket.objects.create(
        title="How to export account statistics to CSV?",
        description="Is there a way to export our weekly support analytics or resolution charts into a CSV/Excel sheet? We need to share this with our executive team.",
        category="GENERAL",
        priority="LOW",
        status="RESOLVED",
        customer=customer1,
        assigned_agent=agent2,
        customer_sentiment="SATISFIED",
        ai_summary="User was seeking instructions on how to export reports and confirmed their query was resolved."
    )

    TicketMessage.objects.create(
        ticket=t3,
        sender=customer1,
        content="Is there a way to export our weekly support analytics or resolution charts into a CSV/Excel sheet? We need to share this with our executive team.",
        created_at=django.utils.timezone.now() - django.utils.timezone.timedelta(hours=10)
    )
    TicketMessage.objects.create(
        ticket=t3,
        sender=agent2,
        content="Hello Neha! Yes, you can export reports. If you go to the Analytics tab on your dashboard, there is a 'Export CSV' button in the upper-right corner of each chart module.",
        created_at=django.utils.timezone.now() - django.utils.timezone.timedelta(hours=9.5)
    )
    TicketMessage.objects.create(
        ticket=t3,
        sender=customer1,
        content="Ah, I see it now! That's exactly what I needed. Thank you so much for the quick help!",
        created_at=django.utils.timezone.now() - django.utils.timezone.timedelta(hours=9.2)
    )

    AuditLog.objects.create(
        ticket=t3,
        actor=customer1,
        action="TICKET_CREATED",
        details={"title": t3.title, "category": t3.category, "priority": t3.priority}
    )
    AuditLog.objects.create(
        ticket=t3,
        actor=agent2,
        action="TICKET_ASSIGNED",
        details={"previous_agent": "None", "new_agent": "agent_emma"}
    )
    AuditLog.objects.create(
        ticket=t3,
        actor=agent2,
        action="TICKET_UPDATED",
        details={"status": {"old": "OPEN", "new": "RESOLVED"}}
    )

    # Seed some notifications
    Notification.objects.create(
        user=agent1,
        text="Ticket #2 webhooks returning 500 error was created.",
        ticket=t2
    )
    Notification.objects.create(
        user=customer1,
        text="Your ticket #3 has been resolved by agent_emma.",
        ticket=t3
    )

    print("Database seeding completed successfully!")
    print(f"Admin: admin / admin123")
    print(f"Agent: agent_john / agent123")
    print(f"Customer: cust_neha / cust123")

if __name__ == '__main__':
    seed()
