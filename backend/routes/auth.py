from fastapi import APIRouter, HTTPException, status
from fastapi.responses import RedirectResponse, JSONResponse
from jose import jwt
import httpx
import os
from datetime import datetime, timedelta
from urllib.parse import urlencode

router = APIRouter(prefix="/auth", tags=["auth"])

# ── Config ────────────────────────────────────────────────────────────────────
GOOGLE_CLIENT_ID     = os.getenv("GOOGLE_CLIENT_ID", "")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET", "")
JWT_SECRET           = os.getenv("JWT_SECRET_KEY", "dev-fallback-secret")
JWT_ALGORITHM        = "HS256"
JWT_EXPIRE_HOURS     = 24

ALLOWED_ADMINS = [
    e.strip().lower()
    for e in os.getenv("ALLOWED_ADMINS", "admin@wireframevisuals.com").split(",")
    if e.strip()
]

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5174")
BACKEND_URL  = os.getenv("BACKEND_URL",  "http://localhost:8000")

GOOGLE_AUTH_URL     = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL    = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"


# ── Helper: create JWT ─────────────────────────────────────────────────────────
def create_jwt(email: str, name: str, picture: str) -> str:
    payload = {
        "sub":     email,
        "name":    name,
        "picture": picture,
        "exp":     datetime.utcnow() + timedelta(hours=JWT_EXPIRE_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


# ── GET /auth/login ───────────────────────────────────────────────────────────
@router.get("/login")
async def google_login():
    """Redirect admin to Google OAuth consent screen."""
    if not GOOGLE_CLIENT_ID:
        raise HTTPException(
            status_code=500,
            detail="Google OAuth is not configured. Set GOOGLE_CLIENT_ID in .env"
        )
    params = {
        "client_id":     GOOGLE_CLIENT_ID,
        "redirect_uri":  f"{BACKEND_URL}/auth/google/callback",
        "response_type": "code",
        "scope":         "openid email profile",
        "access_type":   "offline",
        "prompt":        "select_account",   # Forces account chooser every time
    }
    return RedirectResponse(f"{GOOGLE_AUTH_URL}?{urlencode(params)}")


# ── GET /auth/callback ────────────────────────────────────────────────────────
@router.get("/google/callback")
async def google_callback(code: str = None, error: str = None):
    """
    Google sends the user here after login.
    • Exchange auth code for tokens
    • Fetch user profile
    • Check email against allow-list
    • Issue JWT and redirect to frontend
    """
    # User denied permissions
    if error:
        return RedirectResponse(f"{FRONTEND_URL}?auth_error=access_denied")

    if not code:
        return RedirectResponse(f"{FRONTEND_URL}?auth_error=no_code")

    async with httpx.AsyncClient() as client:
        # 1. Exchange code for access token
        token_resp = await client.post(GOOGLE_TOKEN_URL, data={
            "code":          code,
            "client_id":     GOOGLE_CLIENT_ID,
            "client_secret": GOOGLE_CLIENT_SECRET,
            "redirect_uri":  f"{BACKEND_URL}/auth/google/callback",
            "grant_type":    "authorization_code",
        })

        if token_resp.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}?auth_error=token_exchange_failed")

        tokens = token_resp.json()
        access_token = tokens.get("access_token")

        if not access_token:
            return RedirectResponse(f"{FRONTEND_URL}?auth_error=no_access_token")

        # 2. Fetch user profile from Google
        user_resp = await client.get(
            GOOGLE_USERINFO_URL,
            headers={"Authorization": f"Bearer {access_token}"}
        )

        if user_resp.status_code != 200:
            return RedirectResponse(f"{FRONTEND_URL}?auth_error=userinfo_failed")

        userinfo = user_resp.json()

    email   = userinfo.get("email", "").lower()
    name    = userinfo.get("name", "Admin")
    picture = userinfo.get("picture", "")

    # 3. Check allow-list
    if email not in ALLOWED_ADMINS:
        return RedirectResponse(
            f"{FRONTEND_URL}?auth_error=unauthorized&email={email}"
        )

    # 4. Issue JWT and redirect to dashboard
    token = create_jwt(email, name, picture)
    return RedirectResponse(f"{FRONTEND_URL}?token={token}")


# ── GET /auth/me ──────────────────────────────────────────────────────────────
@router.get("/me")
async def get_me(token: str):
    """Frontend calls this to verify a stored JWT and get user info."""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return {
            "email":   payload.get("sub"),
            "name":    payload.get("name"),
            "picture": payload.get("picture"),
        }
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token"
        )
