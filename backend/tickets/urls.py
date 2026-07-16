from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    TicketViewSet, TicketMessageViewSet, NotificationViewSet, 
    AuditLogListView, get_ai_draft_reply, dashboard_analytics
)

router = DefaultRouter()
router.register(r'tickets', TicketViewSet, basename='ticket')
router.register(r'messages', TicketMessageViewSet, basename='message')
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    path('', include(router.urls)),
    path('audit-logs/', AuditLogListView.as_view(), name='audit-logs'),
    path('ai-draft/', get_ai_draft_reply, name='ai-draft'),
    path('analytics/', dashboard_analytics, name='analytics'),
]
