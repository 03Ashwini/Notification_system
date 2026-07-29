# Centralized Multi-Channel Notification Engine and Admin Matrix

A full-stack notification management system built with Django REST Framework (Backend) and React + Vite (Frontend). It allows administrators to trigger, customize, toggle, and test multi-channel notifications (WhatsApp, Email, and Web Push) dynamically from a single dashboard.

---

## Features

- Centralized Admin Matrix: Manage all triggers (such as login, logout, order_placed) in a single table UI.
- Multi-Channel Dispatch: Supports dispatching across three channels simultaneously:
  - WhatsApp (Meta WhatsApp Cloud Sandbox API)
  - Email (Resend / Postmark API)
  - Web Push (OneSignal Browser Push Notifications)
- Live Channel Toggles: Turn individual channels ON or OFF instantly per trigger.
- Template Customization: Edit message templates, titles, and email subjects directly from the Admin Panel.
- User Website Simulator Tab: Live demo page to simulate user actions and trigger real-time notifications.

---

## Tech Stack

- Backend: Python 3.x, Django 5.x, Django REST Framework, Requests, CORS Headers.
- Frontend: React, Vite, Axios, Bootstrap 5.
- Integrations: Meta Graph API v18.0 (WhatsApp), Resend API (Email), OneSignal REST API (Web Push).
- Deployment Targets: Render (Backend), Vercel (Frontend).

---

## Local Setup and Installation Instructions

### 1. Backend Setup (Django)

1. Clone the repository:
   git clone https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git
   cd YOUR_REPO_NAME/backend

2. Create virtual environment and activate it:
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On Linux/Mac:
   source venv/bin/activate

3. Install dependencies:
   pip install -r requirements.txt

4. Create a .env file inside the Django project root with the following variables:
   WHATSAPP_ACCESS_TOKEN=your_meta_whatsapp_temporary_token
   PHONE_NUMBER_ID=your_meta_phone_number_id
   RESEND_API_KEY=your_resend_api_key
   ONESIGNAL_APP_ID=your_onesignal_app_id
   ONESIGNAL_REST_API_KEY=your_onesignal_rest_api_key

5. Run migrations and start server:
   python manage.py migrate
   python manage.py runserver

The Django API will run at http://127.0.0.1:8000/

---

### 2. Frontend Setup (React)

1. Navigate to frontend directory and install dependencies:
   cd ../frontend
   npm install

2. Start development server:
   npm run dev

The Frontend app will run at http://localhost:5173/

---

## Environment Variables Required

- WHATSAPP_ACCESS_TOKEN: Temporary or Permanent Meta Access Token
- PHONE_NUMBER_ID: WhatsApp Business Test Phone Number ID
- RESEND_API_KEY: API Key for transactional emails
- ONESIGNAL_APP_ID: Application ID for Browser Web Push
- ONESIGNAL_REST_API_KEY: REST API Key for pushing notifications

---

## API Endpoints Summary

- GET /api/triggers/ — List all triggers and their template configurations.
- POST /api/triggers/ — Create a new trigger row.
- PATCH /api/triggers/<id>/ — Update channel toggles or message templates.
- POST /api/fire-trigger/ — Execute a notification trigger across enabled channels.

---

## Deployment Links

- Backend Live URL (Render): https://your-backend.onrender.com
- Frontend Live URL (Vercel): https://your-frontend.vercel.app
- GitHub Repository: https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME