#!/bin/bash
echo "===================================================================="
echo "  SIH26124 - AI-POWERED MOBILE URBAN INTELLIGENCE PLATFORM (BEL)"
echo "===================================================================="
echo ""

echo "[1/3] Starting FastAPI Backend on http://localhost:8000..."
(cd backend && python main.py) &

sleep 3

echo "[2/3] Starting Edge-AI Telemetry Processor..."
(cd edge-ai && python main.py) &

sleep 2

echo "[3/3] Starting GIS Dashboard on http://localhost:5173..."
(cd dashboard && npm run dev) &

echo ""
echo "All services launched!"
echo "- GIS Dashboard : http://localhost:5173"
echo "- Backend API   : http://localhost:8000/docs"
echo ""
