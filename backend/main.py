from dotenv import load_dotenv  # type: ignore
load_dotenv()  # Must be first — loads .env before any os.getenv() calls

from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Depends, BackgroundTasks  # type: ignore
from pydantic import BaseModel, EmailStr  # type: ignore
from fastapi.responses import FileResponse  # type: ignore
from fastapi.middleware.cors import CORSMiddleware  # type: ignore
import shutil
import os
from datetime import datetime
from config.database import applications_collection, meetings_collection  # type: ignore
from services.email_service import (  # type: ignore
    send_meeting_confirmation, send_meeting_alert,
    send_meeting_confirmed_notification, send_meeting_cancelled_notification,
    send_application_confirmation, send_application_alert,
    send_application_approved, send_application_rejected,
)
from bson import ObjectId  # type: ignore
from routes.auth import router as auth_router  # type: ignore
from middleware.auth import verify_token  # type: ignore
from models.schemas import AppStatusUpdate, MeetingRequest, StatusUpdate  # type: ignore

# ── Allowed Origins (comma-separated in ALLOWED_ORIGINS env var) ──────────────
_raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:3000,http://localhost:5173,http://localhost:5174,http://localhost:5175"
)
ALLOWED_ORIGINS = [o.strip() for o in _raw_origins.split(",") if o.strip()]

app = FastAPI(title="Wireframe Visuals API")

# ── CORS ──────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(auth_router)


# ── GET /health — instant liveness probe (no auth) ────────────────────────────
@app.get("/health")
async def health():
    return {"status": "ok"}

# ── Upload directory ──────────────────────────────────────────────────────────
UPLOAD_DIR = "uploads/resumes"
os.makedirs(UPLOAD_DIR, exist_ok=True)


# ── POST /apply — public (job applicants submit here) ─────────────────────────
@app.post("/apply")
async def submit_application(
    background_tasks: BackgroundTasks,
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(...),
    location: str = Form(...),
    role: str = Form(...),
    experience: str = Form(...),
    portfolio: str = Form(...),
    showreel: str = Form(...),
    message: str = Form(...),
    resume_file: UploadFile = File(...)
):
    try:
        if not all([name.strip(), email.strip(), phone.strip(), location.strip(),
                    role.strip(), experience.strip(), portfolio.strip(),
                    showreel.strip(), message.strip()]):
            raise HTTPException(status_code=400, detail="All fields are required")

        if not resume_file.filename.lower().endswith('.pdf'):
            raise HTTPException(status_code=400, detail="Resume must be a PDF file")

        resume_filename = f"{datetime.now().strftime('%Y%m%d%H%M%S')}_{resume_file.filename}"
        file_path = os.path.join(UPLOAD_DIR, resume_filename)

        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(resume_file.file, buffer)

        applicant_data = {
            "name": name, "email": email, "phone": phone,
            "location": location, "role": role, "experience": experience,
            "portfolio": portfolio, "showreel": showreel,
            "resume": resume_filename, "message": message,
            "created_at": datetime.now().isoformat()
        }
        applications_collection.insert_one(applicant_data)

        # ── Send emails in background (non-blocking) ──────────────────────────
        safe_data = {k: v for k, v in applicant_data.items() if k != '_id'}
        background_tasks.add_task(send_application_confirmation, safe_data)
        background_tasks.add_task(send_application_alert,        safe_data)

        return {"message": "Your application has been submitted successfully.\nOur team will review your application and contact you if shortlisted."}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ── GET /resume/:filename — accessible via direct link (no auth required) ─────
@app.get("/resume/{filename}")
async def get_resume(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if os.path.exists(file_path):
        return FileResponse(file_path, media_type='application/pdf')
    raise HTTPException(status_code=404, detail="Resume not found")


# ── Serialise MongoDB doc ─────────────────────────────────────────────────────
def serialize_doc(doc):
    doc["_id"] = str(doc["_id"])
    return doc


# ── GET /applications — admin only (requires JWT) ─────────────────────────────
@app.get("/applications")
async def get_applications(admin=Depends(verify_token)):
    docs = list(applications_collection.find())
    return [serialize_doc(doc) for doc in docs]


# ── DELETE /applications/:id — admin only (requires JWT) ─────────────────────
@app.delete("/applications/{id}")
async def delete_application(id: str, admin=Depends(verify_token)):
    try:
        result = applications_collection.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 1:
            return {"message": "Application deleted successfully"}
        raise HTTPException(status_code=404, detail="Application not found")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


# ── PATCH /applications/:id/status — admin only ───────────────────────────────
@app.patch("/applications/{id}/status")
async def update_application_status(id: str, body: AppStatusUpdate, background_tasks: BackgroundTasks, admin=Depends(verify_token)):
    allowed = {"pending", "approved", "rejected"}
    if body.status not in allowed:
        raise HTTPException(status_code=400, detail=f"Status must be one of {allowed}")
    try:
        result = applications_collection.find_one_and_update(
            {"_id": ObjectId(id)},
            {"$set": {"status": body.status}},
            return_document=True
        )
        if not result:
            raise HTTPException(status_code=404, detail="Application not found")
        app_data = serialize_doc(result)
        # Send status-change email in background
        if body.status == "approved":
            background_tasks.add_task(send_application_approved, app_data)
        elif body.status == "rejected":
            background_tasks.add_task(send_application_rejected, app_data)
        return {"message": "Status updated", "status": body.status}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


# ── POST /schedule-meeting — public (website visitors submit here) ───────────
@app.post("/schedule-meeting")
async def schedule_meeting(data: MeetingRequest, background_tasks: BackgroundTasks):
    if not all([
        data.name.strip(), data.email.strip(), data.phone.strip(),
        data.project_type.strip(), data.meeting_time.strip(), data.message.strip()
    ]):
        raise HTTPException(status_code=400, detail="All fields are required")

    doc = {
        "name":         data.name.strip(),
        "email":        data.email.strip().lower(),
        "phone":        data.phone.strip(),
        "project_type": data.project_type.strip(),
        "meeting_time": data.meeting_time.strip(),
        "message":      data.message.strip(),
        "status":       "pending",
        "created_at":   datetime.now().isoformat(),
    }
    meetings_collection.insert_one(doc)

    # ── Send emails in background (non-blocking) ──────────────────────────────
    safe_doc = {k: v for k, v in doc.items() if k != '_id'}
    background_tasks.add_task(send_meeting_confirmation, safe_doc)
    background_tasks.add_task(send_meeting_alert,        safe_doc)

    return {"message": "Thank you! We will confirm your meeting shortly."}


# ── GET /meetings — admin only ────────────────────────────────────────────────
@app.get("/meetings")
async def get_meetings(admin=Depends(verify_token)):
    docs = list(meetings_collection.find().sort("created_at", -1))
    return [serialize_doc(doc) for doc in docs]


# ── DELETE /meetings/:id — admin only ────────────────────────────────────────
@app.delete("/meetings/{id}")
async def delete_meeting(id: str, admin=Depends(verify_token)):
    try:
        result = meetings_collection.delete_one({"_id": ObjectId(id)})
        if result.deleted_count == 1:
            return {"message": "Meeting request deleted"}
        raise HTTPException(status_code=404, detail="Meeting not found")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")


# ── PATCH /meetings/:id/status — admin only ───────────────────────────────────
@app.patch("/meetings/{id}/status")
async def update_meeting_status(id: str, body: StatusUpdate, background_tasks: BackgroundTasks, admin=Depends(verify_token)):
    allowed = {"pending", "confirmed", "done", "cancelled"}
    if body.status not in allowed:
        raise HTTPException(status_code=400, detail=f"Status must be one of {allowed}")
    try:
        result = meetings_collection.find_one_and_update(
            {"_id": ObjectId(id)},
            {"$set": {"status": body.status}},
            return_document=True
        )
        if not result:
            raise HTTPException(status_code=404, detail="Meeting not found")
        mtg_data = serialize_doc(result)
        # Send notification email in background
        if body.status == "confirmed":
            background_tasks.add_task(send_meeting_confirmed_notification, mtg_data)
        elif body.status == "cancelled":
            background_tasks.add_task(send_meeting_cancelled_notification, mtg_data)
        return {"message": "Status updated", "status": body.status}
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid ID format")



if __name__ == "__main__":
    import uvicorn  # type: ignore
    # Port 10000 is required for Render; locally you can override with PORT env var
    port = int(os.getenv("PORT", "10000"))
    uvicorn.run(app, host="0.0.0.0", port=port)
