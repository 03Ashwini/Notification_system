from rest_framework import serializers
from .models import NotificationTrigger

class NotificationTriggerSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationTrigger
        fields = [
            'id', 
            'name', 
            'description', 
            'wa_template', 
            'wa_enabled', 
            'email_subject', 
            'email_template', 
            'email_enabled', 
            'push_title', 
            'push_template', 
            'push_enabled'
        ]