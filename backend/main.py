import os
import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from database import engine, Base
from routers import events, buses, analytics, issues

# Ensure DB tables exist
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Nagar Netra — Evidence-Fused & Self-Verifying Urban Intelligence Grid",
    description="SIH 2026 (SIH26124) | Team: Code_Mantra | Mobile Urban Sensing & Closed-Loop Verification Platform",
    version="2.0.0"
)

# Enable CORS for React Dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve Snapshot Frame Images
SNAPSHOT_DIR = os.path.join(os.path.dirname(__file__), "snapshots")
os.makedirs(SNAPSHOT_DIR, exist_ok=True)
app.mount("/api/v1/snapshots", StaticFiles(directory=SNAPSHOT_DIR), name="snapshots")

# Include Routers
app.include_router(issues.router, prefix="/api/v1")
app.include_router(events.router, prefix="/api/v1")
app.include_router(buses.router, prefix="/api/v1")
app.include_router(analytics.router, prefix="/api/v1")

@app.get("/")
def health_check():
    return {
        "status": "online",
        "platform": "Nagar Netra",
        "concept": "Evidence-Fused & Self-Verifying Urban Intelligence Grid",
        "ps_id": "SIH26124",
        "team": "Code_Mantra",
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

