import os
import django

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'nexus_support.settings')
django.setup()

from django.contrib.auth import get_user_model
from tickets.models import Ticket, TicketMessage, AuditLog, Notification

User = get_user_model()

def clear_all():
    print("Clearing all support tickets...")
    Ticket.objects.all().delete()
    
    print("Clearing all conversation messages...")
    TicketMessage.objects.all().delete()
    
    print("Clearing all system audit logs...")
    AuditLog.objects.all().delete()
    
    print("Clearing all user notifications...")
    Notification.objects.all().delete()
    
    print("Clearing non-admin users...")
    User.objects.exclude(username='admin').delete()
    
    # Ensure at least the primary admin account exists to log in
    if not User.objects.filter(username='admin').exists():
        print("Re-creating primary admin user...")
        User.objects.create_superuser(
            username='admin',
            email='admin@nexus.ai',
            password='admin123',
            role='ADMIN',
            first_name='Sarah',
            last_name='Connor'
        )
    else:
        # Reset password to default if admin existed
        admin = User.objects.get(username='admin')
        admin.set_password('admin123')
        admin.save()
        
    print("Database cleaned successfully. Slates are clear!")

if __name__ == '__main__':
    clear_all()
