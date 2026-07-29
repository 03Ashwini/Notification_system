from django.contrib import admin

# Register your models here.
from django.contrib import admin
from .models import NotificationTrigger

admin.site.register(NotificationTrigger)