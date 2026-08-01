from fastapi import HTTPException, Security, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
import os

security = HTTPBearer()

JWT_SECRET = os.getenv("JWT_SECRET_KEY", "dev-fallback-secret")
JWT_ALGORITHM = "HS256"


def verify_token(credentials: HTTPAuthorizationCredentials = Security(security)):
    """
    FastAPI dependency — validates JWT Bearer token on protected routes.
    Raises 401 if token is missing, invalid, or expired.
    """
    token = credentials.credentials
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token. Please log in again.",
            headers={"WWW-Authenticate": "Bearer"},
        )
