from django.db import models

# Create your models here.
from django.db import models

class NotificationTrigger(models.Model):
    name = models.CharField(max_length=100, unique=True) # e.g. "login", "logout"
    description = models.CharField(max_length=255, blank=True)

    # WhatsApp Channel
    wa_template = models.TextField(default="Welcome back!")
    wa_enabled = models.BooleanField(default=True)

    # Email Channel
    email_subject = models.CharField(max_length=255, default="Notification")
    email_template = models.TextField(default="You have a new update.")
    email_enabled = models.BooleanField(default=True)

    # Web Push Channel
    push_title = models.CharField(max_length=255, default="Alert")
    push_template = models.TextField(default="Check this out!")
    push_enabled = models.BooleanField(default=True)

    def __str__(self):
        return self.name