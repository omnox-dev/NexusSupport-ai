from django.core.management.base import BaseCommand
from tickets.connection_checker import check_all_connections

class Command(BaseCommand):
    help = "Checks status of all external connections (Database, Gemini AI service, etc.)"

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING("=== NEXUS SUPPORT SYSTEM CONNECTION CHECK ==="))
        
        health = check_all_connections()
        
        db = health["services"]["database"]
        self.stdout.write(self.style.HTTP_INFO(f"\n1. DATABASE CONNECTION ({db['engine'].upper()}):"))
        if db["status"] == "CONNECTED":
            self.stdout.write(self.style.SUCCESS(f"   [OK] Connected to '{db['database']}' on '{db['host']}' ({db['response_time_ms']} ms)"))
        else:
            self.stdout.write(self.style.ERROR(f"   [FAILED] {db.get('error', 'Unable to connect to database')}"))

        ai = health["services"]["ai_service"]
        self.stdout.write(self.style.HTTP_INFO(f"\n2. EXTERNAL AI SERVICE ({ai['provider']}):"))
        if ai["status"] == "CONNECTED":
            self.stdout.write(self.style.SUCCESS(f"   [OK] Connected to Gemini API ({ai['response_time_ms']} ms)"))
        elif ai["status"] == "FALLBACK_MODE":
            self.stdout.write(self.style.WARNING(f"   [NOTICE] Mode: {ai['mode']}"))
        else:
            self.stdout.write(self.style.ERROR(f"   [ERROR] {ai.get('error', 'API Error')} (Using local rule-based fallback)"))

        self.stdout.write(self.style.MIGRATE_HEADING("\n=== OVERALL SYSTEM STATUS ==="))
        if health["status"] == "HEALTHY":
            self.stdout.write(self.style.SUCCESS("STATUS: HEALTHY - All services fully operational.\n"))
        elif health["status"] == "DEGRADED":
            self.stdout.write(self.style.WARNING("STATUS: DEGRADED - Primary database connected, AI using local fallback.\n"))
        else:
            self.stdout.write(self.style.ERROR("STATUS: UNHEALTHY - Critical database connection failure.\n"))
