"""
email_service.py — Wireframe Visuals
Sends branded HTML emails via Gmail SMTP using fastapi-mail.

Two email types:
  1. send_meeting_confirmation(data)  → to the visitor who submitted the form
  2. send_meeting_alert(data)         → to the admin (ALLOWED_ADMINS)
  3. send_application_confirmation(data) → to a job applicant
  4. send_application_alert(data)     → to the admin about new job app
"""

import os
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType  # type: ignore


# ── Lazy SMTP config (initialised on first send, after .env is loaded) ── ────
_mailer: FastMail | None = None

def _get_mailer() -> FastMail:
    global _mailer
    if _mailer is None:
        conf = ConnectionConfig(
            MAIL_USERNAME   = os.getenv("MAIL_USERNAME", ""),
            MAIL_PASSWORD   = os.getenv("MAIL_PASSWORD", ""),
            MAIL_FROM       = os.getenv("MAIL_FROM", ""),
            MAIL_FROM_NAME  = os.getenv("MAIL_FROM_NAME", "Wireframe Visuals"),
            MAIL_PORT       = 587,
            MAIL_SERVER     = "smtp.gmail.com",
            MAIL_STARTTLS   = True,
            MAIL_SSL_TLS    = False,
            USE_CREDENTIALS = True,
            VALIDATE_CERTS  = True,
        )
        _mailer = FastMail(conf)
    return _mailer

# ── Lazy helpers (read at call-time so .env is already loaded) ───────────────
def _admin_email() -> str:
    return os.getenv("ALLOWED_ADMINS", "").split(",")[0].strip()

def _dashboard_url() -> str:
    return os.getenv("ADMIN_DASHBOARD_URL", "http://localhost:5175")


# ── Shared HTML shell ─────────────────────────────────────────────────────────
def _wrap(content_html: str, title: str) -> str:
    return f"""
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>{title}</title>
</head>
<body style="margin:0;padding:0;background:#0D0D0F;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0D0D0F;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

        <!-- Header -->
        <tr>
          <td style="background:#111113;border-radius:16px 16px 0 0;padding:32px 40px;border-bottom:1px solid #1a1a1e;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td>
                  <div style="width:40px;height:40px;background:linear-gradient(135deg,#E10600,#ff3520);border-radius:10px;display:inline-block;
                       text-align:center;line-height:40px;font-size:18px;vertical-align:middle;margin-right:10px;">▲</div>
                  <span style="font-size:15px;font-weight:800;color:#fff;letter-spacing:0.06em;vertical-align:middle;">WIREFRAME VISUALS</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="background:#111113;padding:36px 40px;">
            {content_html}
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#0a0a0c;border-radius:0 0 16px 16px;padding:20px 40px;border-top:1px solid #1a1a1e;text-align:center;">
            <p style="margin:0;font-size:11px;color:#444;letter-spacing:0.08em;">
              WIREFRAME VISUALS · hello@wireframevisuals.com<br/>
              © 2025 Wireframe Visuals. All rights reserved.
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
"""

def _field_row(label: str, value: str) -> str:
    return f"""
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #1a1a1e;">
        <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.12em;color:#666;font-weight:700;">{label}</span><br/>
        <span style="font-size:14px;color:#ccc;margin-top:4px;display:block;">{value}</span>
      </td>
    </tr>"""

# ─────────────────────────────────────────────────────────────────────────────
#  MEETING EMAILS
# ─────────────────────────────────────────────────────────────────────────────

async def send_meeting_confirmation(data: dict):
    """Confirmation email to the person who requested the meeting."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.02em;">
            Meeting Request Received ✓
        </h1>
        <p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">
            Hi <strong style="color:#fff;">{data['name']}</strong>, we've received your meeting request
            and will confirm the time shortly via email.
        </p>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:28px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Project Type', data['project_type'])}
            {_field_row('Preferred Time', data['meeting_time'])}
            {_field_row('Your Message', data['message'])}
          </table>
        </div>

        <div style="background:rgba(225,6,0,0.08);border:1px solid rgba(225,6,0,0.2);border-radius:10px;padding:16px 20px;margin-bottom:28px;">
          <p style="margin:0;font-size:13px;color:#aaa;line-height:1.7;">
            📅 Our team usually responds within <strong style="color:#fff;">24 hours</strong> 
            on weekdays. If you need urgent assistance, reply directly to this email.
          </p>
        </div>

        <p style="margin:0;font-size:13px;color:#666;line-height:1.7;">
            Warm regards,<br/>
            <strong style="color:#E10600;">The Wireframe Visuals Team</strong>
        </p>
    """, "Meeting Request Confirmed — Wireframe Visuals")

    msg = MessageSchema(
        subject="✓ We received your meeting request — Wireframe Visuals",
        recipients=[data["email"]],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)


async def send_meeting_alert(data: dict):
    """Alert email to the admin about a new meeting request."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#fff;">
            🔔 New Meeting Request
        </h1>
        <p style="margin:0 0 24px;font-size:13px;color:#888;">
            Submitted on {data.get('created_at','now')}
        </p>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:24px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Name',         data['name'])}
            {_field_row('Email',        data['email'])}
            {_field_row('Phone',        data['phone'])}
            {_field_row('Project Type', data['project_type'])}
            {_field_row('Meeting Time', data['meeting_time'])}
            {_field_row('Message',      data['message'])}
          </table>
        </div>

        <a href="http://localhost:5175"
           style="display:inline-block;background:#E10600;color:#fff;text-decoration:none;
                  padding:12px 28px;border-radius:8px;font-size:13px;font-weight:700;
                  letter-spacing:0.08em;text-transform:uppercase;">
          View in Dashboard →
        </a>
    """, "New Meeting Request — Wireframe Visuals")

    msg = MessageSchema(
        subject=f"🔔 New meeting request from {data['name']} — Wireframe Visuals",
        recipients=[_admin_email()],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)


async def send_meeting_confirmed_notification(data: dict):
    """Email to the requester when admin confirms their meeting."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.02em;">
            ✅ Meeting Confirmed!
        </h1>
        <p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">
            Hi <strong style="color:#fff;">{data['name']}</strong>, great news! Your meeting request
            with <strong style="color:#E10600;">Wireframe Visuals</strong> has been
            <strong style="color:#22c55e;">confirmed</strong>.
        </p>

        <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:10px;padding:20px 24px;margin-bottom:28px;">
          <p style="margin:0;font-size:13px;color:#aaa;line-height:1.8;">
            📅 Our team will reach out to you on
            <strong style="color:#fff;">{data.get('phone', 'your registered phone')}</strong>
            or via email to confirm the exact meeting details. Please keep an eye on your inbox.
          </p>
        </div>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:28px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Project Type', data['project_type'])}
            {_field_row('Preferred Time', data['meeting_time'])}
            {_field_row('Request ID', '#' + data['_id'][-10:].upper())}
          </table>
        </div>

        <p style="margin:0;font-size:13px;color:#666;line-height:1.7;">
            Looking forward to connecting,<br/>
            <strong style="color:#E10600;">The Wireframe Visuals Team</strong>
        </p>
    """, "Meeting Confirmed — Wireframe Visuals")

    msg = MessageSchema(
        subject="✅ Your meeting with Wireframe Visuals is confirmed!",
        recipients=[data["email"]],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)


async def send_meeting_cancelled_notification(data: dict):
    """Email to the requester when admin cancels their meeting request."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.02em;">
            Meeting Request Update
        </h1>
        <p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">
            Hi <strong style="color:#fff;">{data['name']}</strong>, thank you for reaching out to
            <strong style="color:#E10600;">Wireframe Visuals</strong>.
        </p>

        <div style="background:rgba(225,6,0,0.08);border:1px solid rgba(225,6,0,0.2);border-radius:10px;padding:20px 24px;margin-bottom:28px;">
          <p style="margin:0;font-size:13px;color:#aaa;line-height:1.8;">
            Unfortunately, we are unable to accommodate your meeting request for
            <strong style="color:#fff;">{data['meeting_time']}</strong> at this time.
            This may be due to scheduling conflicts or availability.<br/><br/>
            We'd love to connect at a better time — please feel free to
            <strong style="color:#fff;">submit a new request</strong> with an alternative preferred time.
          </p>
        </div>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:28px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Project Type', data['project_type'])}
            {_field_row('Requested Time', data['meeting_time'])}
          </table>
        </div>

        <p style="margin:0;font-size:13px;color:#666;line-height:1.7;">
            We apologise for any inconvenience.<br/>
            <strong style="color:#E10600;">The Wireframe Visuals Team</strong>
        </p>
    """, "Meeting Request Update — Wireframe Visuals")

    msg = MessageSchema(
        subject="Re: Your meeting request — Wireframe Visuals",
        recipients=[data["email"]],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)


# ─────────────────────────────────────────────────────────────────────────────
#  APPLICATION EMAILS
# ─────────────────────────────────────────────────────────────────────────────

async def send_application_confirmation(data: dict):
    """Confirmation email to a job applicant."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.02em;">
            Application Received ✓
        </h1>
        <p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">
            Hi <strong style="color:#fff;">{data['name']}</strong>, thank you for applying to
            <strong style="color:#E10600;">Wireframe Visuals</strong>. We've received your application
            for the <strong style="color:#fff;">{data['role']}</strong> role.
        </p>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:28px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Role Applied', data['role'])}
            {_field_row('Experience',   data['experience'] + ' years')}
            {_field_row('Location',     data['location'])}
          </table>
        </div>

        <div style="background:rgba(225,6,0,0.08);border:1px solid rgba(225,6,0,0.2);border-radius:10px;padding:16px 20px;margin-bottom:28px;">
          <p style="margin:0;font-size:13px;color:#aaa;line-height:1.7;">
            Our team reviews every application carefully. If your profile matches our requirements,
            we'll reach out within <strong style="color:#fff;">5–7 business days</strong>.
          </p>
        </div>

        <p style="margin:0;font-size:13px;color:#666;line-height:1.7;">
            Best of luck,<br/>
            <strong style="color:#E10600;">The Wireframe Visuals Team</strong>
        </p>
    """, "Application Received — Wireframe Visuals")

    msg = MessageSchema(
        subject=f"✓ Application received for {data['role']} — Wireframe Visuals",
        recipients=[data["email"]],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)


async def send_application_alert(data: dict):
    """Alert email to the admin about a new job application."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:22px;font-weight:800;color:#fff;">
            📋 New Job Application
        </h1>
        <p style="margin:0 0 24px;font-size:13px;color:#888;">
            Role: <strong style="color:#E10600;">{data['role']}</strong>
        </p>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:24px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Name',       data['name'])}
            {_field_row('Email',      data['email'])}
            {_field_row('Phone',      data['phone'])}
            {_field_row('Location',   data['location'])}
            {_field_row('Experience', data['experience'] + ' years')}
            {_field_row('Portfolio',  data['portfolio'])}
            {_field_row('Message',    data['message'])}
          </table>
        </div>

        <a href="http://localhost:5175"
           style="display:inline-block;background:#E10600;color:#fff;text-decoration:none;
                  padding:12px 28px;border-radius:8px;font-size:13px;font-weight:700;
                  letter-spacing:0.08em;text-transform:uppercase;">
          View in Dashboard →
        </a>
    """, "New Application — Wireframe Visuals")

    msg = MessageSchema(
        subject=f"📋 New application: {data['name']} for {data['role']} — Wireframe Visuals",
        recipients=[_admin_email()],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)


# ─────────────────────────────────────────────────────────────────────────────
#  APPLICATION STATUS CHANGE EMAILS
# ─────────────────────────────────────────────────────────────────────────────

async def send_application_approved(data: dict):
    """Email to applicant when their application is approved/shortlisted."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.02em;">
            🎉 Application Shortlisted!
        </h1>
        <p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">
            Hi <strong style="color:#fff;">{data['name']}</strong>, congratulations! Your application
            for the <strong style="color:#E10600;">{data['role']}</strong> role has been
            <strong style="color:#22c55e;">shortlisted</strong> by our team.
        </p>

        <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:10px;padding:20px 24px;margin-bottom:28px;">
          <p style="margin:0;font-size:13px;color:#aaa;line-height:1.8;">
            ✅ Our team will be in touch shortly with the <strong style="color:#fff;">next steps</strong>,
            including a potential interview schedule. Please keep an eye on your inbox and
            ensure you're reachable on <strong style="color:#fff;">{data.get('phone','your registered phone')}</strong>.
          </p>
        </div>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:28px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Role', data['role'])}
            {_field_row('Experience', str(data.get('experience','—')) + ' years')}
            {_field_row('Application ID', '#' + str(data['_id'])[-10:].upper())}  # type: ignore
          </table>
        </div>

        <p style="margin:0;font-size:13px;color:#666;line-height:1.7;">
            Warm regards,<br/>
            <strong style="color:#E10600;">The Wireframe Visuals Team</strong>
        </p>
    """, "Application Shortlisted — Wireframe Visuals")

    msg = MessageSchema(
        subject=f"🎉 You've been shortlisted for {data['role']} — Wireframe Visuals",
        recipients=[data["email"]],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)


async def send_application_rejected(data: dict):
    """Email to applicant when their application is rejected."""
    body = _wrap(f"""
        <h1 style="margin:0 0 6px;font-size:26px;font-weight:800;color:#fff;letter-spacing:-0.02em;">
            Application Update
        </h1>
        <p style="margin:0 0 28px;font-size:14px;color:#888;line-height:1.7;">
            Hi <strong style="color:#fff;">{data['name']}</strong>, thank you for your interest in
            <strong style="color:#E10600;">Wireframe Visuals</strong> and for applying for the
            <strong style="color:#fff;">{data['role']}</strong> role.
        </p>

        <div style="background:rgba(225,6,0,0.08);border:1px solid rgba(225,6,0,0.2);border-radius:10px;padding:20px 24px;margin-bottom:28px;">
          <p style="margin:0;font-size:13px;color:#aaa;line-height:1.8;">
            After careful consideration, we regret to inform you that we will not be moving
            forward with your application at this time. This was a difficult decision given
            the high volume of strong applicants we received.<br/><br/>
            We encourage you to <strong style="color:#fff;">apply again in the future</strong>
            as new roles become available.
          </p>
        </div>

        <div style="background:#0D0D0F;border-radius:10px;padding:4px 20px 4px;margin-bottom:28px;border:1px solid #1a1a1e;">
          <table width="100%" cellpadding="0" cellspacing="0">
            {_field_row('Role Applied', data['role'])}
            {_field_row('Application ID', '#' + str(data['_id'])[-10:].upper())}  # type: ignore
          </table>
        </div>

        <p style="margin:0;font-size:13px;color:#666;line-height:1.7;">
            We wish you the very best in your career journey.<br/>
            <strong style="color:#E10600;">The Wireframe Visuals Team</strong>
        </p>
    """, "Application Update — Wireframe Visuals")

    msg = MessageSchema(
        subject=f"Re: Your application for {data['role']} — Wireframe Visuals",
        recipients=[data["email"]],
        body=body,
        subtype=MessageType.html,
    )
    await _get_mailer().send_message(msg)
