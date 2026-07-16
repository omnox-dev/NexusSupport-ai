from rest_framework import serializers
from authentication.serializers import UserSerializer
from .models import Ticket, TicketMessage, AuditLog, Notification

class TicketMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source='sender.username', read_only=True)
    sender_role = serializers.CharField(source='sender.role', read_only=True)

    class Meta:
        model = TicketMessage
        fields = ('id', 'ticket', 'sender', 'sender_name', 'sender_role', 'content', 'is_internal_note', 'created_at')
        read_only_fields = ('sender',)


class AuditLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.CharField(source='actor.username', read_only=True)
    actor_role = serializers.CharField(source='actor.role', read_only=True)

    class Meta:
        model = AuditLog
        fields = ('id', 'ticket', 'actor_name', 'actor_role', 'action', 'details', 'timestamp')


class TicketSerializer(serializers.ModelSerializer):
    customer_details = UserSerializer(source='customer', read_only=True)
    agent_details = UserSerializer(source='assigned_agent', read_only=True)
    messages_count = serializers.IntegerField(source='messages.count', read_only=True)

    class Meta:
        model = Ticket
        fields = (
            'id', 'title', 'description', 'category', 'priority', 
            'status', 'customer', 'customer_details', 'assigned_agent', 
            'agent_details', 'customer_sentiment', 'ai_summary', 
            'messages_count', 'created_at', 'updated_at'
        )
        read_only_fields = ('customer', 'customer_sentiment', 'ai_summary')


class TicketDetailSerializer(serializers.ModelSerializer):
    customer_details = UserSerializer(source='customer', read_only=True)
    agent_details = UserSerializer(source='assigned_agent', read_only=True)
    messages = serializers.SerializerMethodField()
    audit_logs = AuditLogSerializer(many=True, read_only=True)

    class Meta:
        model = Ticket
        fields = (
            'id', 'title', 'description', 'category', 'priority', 
            'status', 'customer', 'customer_details', 'assigned_agent', 
            'agent_details', 'customer_sentiment', 'ai_summary', 
            'messages', 'audit_logs', 'created_at', 'updated_at'
        )
        read_only_fields = ('customer', 'customer_sentiment', 'ai_summary')

    def get_messages(self, obj):
        # Customers cannot see internal notes
        request = self.context.get('request')
        messages_queryset = obj.messages.all().order_by('created_at')
        
        if request and request.user.role == 'CUSTOMER':
            messages_queryset = messages_queryset.filter(is_internal_note=False)
            
        return TicketMessageSerializer(messages_queryset, many=True).data


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ('id', 'user', 'text', 'is_read', 'ticket', 'created_at')
