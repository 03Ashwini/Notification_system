import os
import requests
from rest_framework import viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import NotificationTrigger
from .serializers import NotificationTriggerSerializer

# -------------------------------------------------------------
# HELPER FUNCTIONS TO CALL EXTERNAL APIS (Sandbox Integrations)
# -------------------------------------------------------------

def send_whatsapp(to_phone, message_text):
    access_token = os.getenv('WHATSAPP_ACCESS_TOKEN')
    phone_number_id = os.getenv('PHONE_NUMBER_ID')
    print("--- WHATSAPP DEBUG ---")
    print("TOKEN:", access_token[:10] if access_token else "NONE")
    print("PHONE ID:", phone_number_id)
    print("----------------------")
    if not access_token or not phone_number_id:
        return {"status": "failed", "reason": "WhatsApp keys missing in .env"}

    url = f"https://graph.facebook.com/v18.0/{phone_number_id}/messages"
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": to_phone,
        "type": "text",
        "text": {"body": message_text}
    }
    try:
        res = requests.post(url, json=payload, headers=headers, timeout=10)
        return {"status_code": res.status_code, "response": res.json()}
    except Exception as e:
        return {"status": "failed", "error": str(e)}

def send_email(to_email, subject, body):
    api_key = os.getenv('RESEND_API_KEY')
    from_email = "onboarding@resend.dev"

    if not api_key:
        return {"status": "failed", "reason": "Resend API key missing in .env"}

    url = "https://api.resend.com/emails"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "from": from_email,
        "to": [to_email],
        "subject": subject,
        "html": f"<p>{body}</p>"
    }
    try:
        res = requests.post(url, json=payload, headers=headers, timeout=10)
        return {"status_code": res.status_code, "response": res.json()}
    except Exception as e:
        return {"status": "failed", "error": str(e)}


def send_web_push(player_id, title, message_text):
    app_id = os.getenv('ONESIGNAL_APP_ID')
    api_key = os.getenv('ONESIGNAL_REST_API_KEY')

    if not app_id or not api_key:
        return {"status": "failed", "reason": "OneSignal keys missing in .env"}

    url = "https://onesignal.com/api/v1/notifications"
    headers = {
        "Authorization": f"Basic {api_key}",
        "Content-Type": "application/json"
    }
    payload = {
        "app_id": app_id,
        "include_player_ids": [player_id],
        "headings": {"en": title},
        "contents": {"en": message_text}
    }
    try:
        res = requests.post(url, json=payload, headers=headers, timeout=10)
        return {"status_code": res.status_code, "response": res.json()}
    except Exception as e:
        return {"status": "failed", "error": str(e)}


# -------------------------------------------------------------
# API VIEWS FOR FRONTEND REACT MATRIX
# -------------------------------------------------------------

class NotificationTriggerViewSet(viewsets.ModelViewSet):
    """
    Provides CRUD operations for Trigger rows.
    Frontend directly calls PATCH on this to update templates / toggles.
    """
    queryset = NotificationTrigger.objects.all()
    serializer_class = NotificationTriggerSerializer


class FireTriggerView(APIView):
    """
    API endpoint called when user actions occur (e.g. login, logout)
    OR when Admin clicks "Test Send" from React UI.
    """
    def post(self, request):
        trigger_name = request.data.get("trigger_name")
        target_phone = request.data.get("phone")
        target_email = request.data.get("email")
        target_player_id = request.data.get("onesignal_player_id")

        if not trigger_name:
            return Response({"error": "trigger_name parameter is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            trigger = NotificationTrigger.objects.get(name__iexact=trigger_name)
        except NotificationTrigger.DoesNotExist:
            return Response({"error": f"Trigger '{trigger_name}' not found in database"}, status=status.HTTP_404_NOT_FOUND)

        results = {}

        # 1. WhatsApp Channel
        if trigger.wa_enabled and target_phone:
            results['whatsapp'] = send_whatsapp(target_phone, trigger.wa_template)
        else:
            results['whatsapp'] = "Skipped (Disabled or No Phone provided)"

        # 2. Email Channel
        if trigger.email_enabled and target_email:
            results['email'] = send_email(target_email, trigger.email_subject, trigger.email_template)
        else:
            results['email'] = "Skipped (Disabled or No Email provided)"

        # 3. Web Push Channel
        if trigger.push_enabled and target_player_id:
            results['push'] = send_web_push(target_player_id, trigger.push_title, trigger.push_template)
        else:
            results['push'] = "Skipped (Disabled or No Player ID provided)"

        return Response({
            "message": f"Trigger '{trigger.name}' processed successfully",
            "results": results
        }, status=status.HTTP_200_OK)