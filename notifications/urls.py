from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import NotificationTriggerViewSet, FireTriggerView

router = DefaultRouter()
router.register(r'triggers', NotificationTriggerViewSet, basename='trigger')

urlpatterns = [
    path('', include(router.urls)),
    path('fire-trigger/', FireTriggerView.as_view(), name='fire-trigger'),
]