import time
import logging
from django.db import connection
from django.conf import settings
from google import genai

logger = logging.getLogger(__name__)

def check_all_connections():
    """
    Checks status of all external services and resources connected to the system:
    1. Database (SQLite or PostgreSQL)
    2. Google Gemini AI API Service
    Returns a structured dictionary of connection health metrics.
    """
    results = {
        "status": "HEALTHY",
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "services": {}
    }

    # 1. Check Database Connection
    db_status = {
        "status": "DISCONNECTED",
        "engine": connection.vendor,
        "database": str(settings.DATABASES['default'].get('NAME', '')),
        "host": settings.DATABASES['default'].get('HOST', 'localhost') or 'localhost',
        "response_time_ms": None,
        "error": None
    }
    
    try:
        start_time = time.time()
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1;")
            cursor.fetchone()
        latency = round((time.time() - start_time) * 1000, 2)
        db_status["status"] = "CONNECTED"
        db_status["response_time_ms"] = latency
    except Exception as e:
        db_status["status"] = "ERROR"
        db_status["error"] = str(e)
        results["status"] = "UNHEALTHY"

    results["services"]["database"] = db_status

    # 2. Check Gemini AI Service Connection
    api_key = getattr(settings, 'GEMINI_API_KEY', '') or getattr(settings, 'GEMINI_API_KEY', None)
    if not api_key:
        import os
        api_key = os.environ.get("GEMINI_API_KEY", "")

    ai_status = {
        "status": "FALLBACK_MODE",
        "provider": "Google Gemini AI",
        "model": "gemini-2.5-flash",
        "mode": "Rule-based Local Engine (No API key set)",
        "response_time_ms": None,
        "error": None
    }

    if api_key and api_key != "your_gemini_api_key_here":
        try:
            start_time = time.time()
            client = genai.Client(api_key=api_key)
            # Lightweight test ping call
            response = client.models.generate_content(
                model='gemini-2.5-flash',
                contents='Ping test. Reply with OK.',
            )
            latency = round((time.time() - start_time) * 1000, 2)
            if response and response.text:
                ai_status["status"] = "CONNECTED"
                ai_status["mode"] = "Active Gemini API"
                ai_status["response_time_ms"] = latency
            else:
                ai_status["status"] = "DEGRADED"
                ai_status["error"] = "Empty response from Gemini API"
        except Exception as e:
            ai_status["status"] = "API_ERROR"
            ai_status["mode"] = "Rule-based Local Engine (Fallback due to API error)"
            ai_status["error"] = str(e)
            if results["status"] == "HEALTHY":
                results["status"] = "DEGRADED"
    else:
        ai_status["mode"] = "Local Keyword Rules Engine (Default)"

    results["services"]["ai_service"] = ai_status

    return results
