import sqlite3
import requests
import json
import base64
import cv2
import threading
import time
import os
from config import BACKEND_URL, API_KEY, LOCAL_DB_PATH, BUS_ID

class EventEmitter:
    """
    Offline-first event emitter. Queues events into SQLite locally 
    and flushes them to the central FastAPI backend over HTTP.
    """
    def __init__(self, backend_url=BACKEND_URL, api_key=API_KEY, db_path=LOCAL_DB_PATH):
        self.backend_url = backend_url
        self.api_key = api_key
        self.db_path = db_path
        self._init_db()
        self._running = True
        self._flush_thread = threading.Thread(target=self._retry_worker, daemon=True)
        self._flush_thread.start()

    def _init_db(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS pending_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                payload_json TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        conn.commit()
        conn.close()

    def encode_frame(self, frame):
        """Converts an OpenCV image frame into base64 JPEG string."""
        if frame is None:
            return ""
        _, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        return "data:image/jpeg;base64," + base64.b64encode(buffer).decode('utf-8')

    def emit(self, event_type, confidence, lat, lon, timestamp, frame=None, bus_id=BUS_ID, details=None, quality_score=1.0):
        snapshot_b64 = self.encode_frame(frame) if frame is not None else ""
        
        payload = {
            "event_type": event_type,
            "confidence": round(float(confidence), 3),
            "timestamp": timestamp,
            "lat": float(lat),
            "lon": float(lon),
            "bus_id": bus_id,
            "frame_snapshot": snapshot_b64,
            "details": details or {},
            "quality_score": float(quality_score)
        }

        # Store in local queue
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("INSERT INTO pending_events (payload_json) VALUES (?)", (json.dumps(payload),))
        conn.commit()
        conn.close()

        print(f"[EDGE-EMITTER] Enqueued event '{event_type}' (conf: {confidence:.2f}) at ({lat:.4f}, {lon:.4f})")
        # Attempt immediate dispatch
        self.flush_queue()

    def flush_queue(self):
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute("SELECT id, payload_json FROM pending_events ORDER BY id ASC LIMIT 10")
        rows = cursor.fetchall()
        conn.close()

        if not rows:
            return

        headers = {
            "Content-Type": "application/json",
            "X-API-Key": self.api_key
        }

        successful_ids = []
        for event_id, payload_str in rows:
            try:
                resp = requests.post(f"{self.backend_url}/events", data=payload_str, headers=headers, timeout=4)
                if resp.status_code in (200, 201):
                    successful_ids.append(event_id)
                    print(f"[EDGE-EMITTER] Successfully transmitted event #{event_id} to backend.")
                else:
                    print(f"[EDGE-EMITTER] Backend rejected event #{event_id}: HTTP {resp.status_code}")
                    break
            except Exception as e:
                # Network unreachable, stop current flush batch
                print(f"[EDGE-EMITTER] Network unreachable ({e}). Queued for retry.")
                break

        if successful_ids:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            cursor.executemany("DELETE FROM pending_events WHERE id = ?", [(i,) for i in successful_ids])
            conn.commit()
            conn.close()

    def _retry_worker(self):
        while self._running:
            time.sleep(10)
            try:
                self.flush_queue()
            except Exception:
                pass

    def stop(self):
        self._running = False
