#!/bin/bash
# ─────────────────────────────────────────────
#  Wireframe Visuals — Render Start Script
#  Render requires the app to bind to port 10000
# ─────────────────────────────────────────────
uvicorn main:app --host 0.0.0.0 --port 10000
