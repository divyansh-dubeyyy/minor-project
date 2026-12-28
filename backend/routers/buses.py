from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import BusModel
from schemas import BusStatusResponse

router = APIRouter(prefix="/buses", tags=["Fleet Management"])

@router.get("", response_model=List[BusStatusResponse])
def get_active_buses(db: Session = Depends(get_db)):
    """
    Returns active fleet buses and their last reported GPS locations.
    """
    buses = db.query(BusModel).all()
    return buses
