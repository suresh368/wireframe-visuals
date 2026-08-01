"""
models/schemas.py — Wireframe Visuals
Pydantic request/response schemas shared across routes.
"""
from pydantic import BaseModel, EmailStr
from typing import Optional


# ── Application ───────────────────────────────────────────────────────────────
class ApplicationOut(BaseModel):
    id:         str
    name:       str
    email:      str
    phone:      str
    location:   str
    role:       str
    experience: str
    portfolio:  str
    showreel:   str
    resume:     str
    message:    str
    status:     Optional[str] = "pending"
    created_at: Optional[str] = None


class AppStatusUpdate(BaseModel):
    status: str  # pending | approved | rejected


# ── Meeting ───────────────────────────────────────────────────────────────────
class MeetingRequest(BaseModel):
    name:         str
    email:        EmailStr
    phone:        str
    project_type: str
    meeting_time: str
    message:      str


class MeetingOut(BaseModel):
    id:           str
    name:         str
    email:        str
    phone:        str
    project_type: str
    meeting_time: str
    message:      str
    status:       Optional[str] = "pending"
    created_at:   Optional[str] = None


class StatusUpdate(BaseModel):
    status: str  # pending | confirmed | done | cancelled
