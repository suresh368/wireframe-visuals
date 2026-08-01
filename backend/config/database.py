from pymongo import MongoClient  # type: ignore
import os

# ── MongoDB Atlas (production) or local (development) ─────────────────────────
# Set MONGO_URI in Render environment variables to your Atlas connection string:
# mongodb+srv://<user>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")

client = MongoClient(MONGO_URI)

db = client["wireframe_visuals"]

# ── Collections ───────────────────────────────────────────────────────────────
applications_collection = db["applications"]
meetings_collection     = db["meetings"]
admins_collection       = db["admins"]
