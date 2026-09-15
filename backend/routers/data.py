from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session
from typing import List, Optional

import models, schemas, dependencies
from database import get_db

router = APIRouter(prefix="/api", tags=["core data"])

@router.get("/states")
def get_states(db: Session = Depends(get_db), _: None = Depends(dependencies.audit_logger)):
    states = db.query(models.State.state_id, models.State.name).all()
    return [{"state_id": s.state_id, "name": s.name} for s in states]

@router.get("/districts")
def get_districts(state_id: int, db: Session = Depends(get_db), _: None = Depends(dependencies.audit_logger)):
    districts = db.query(models.District.district_id, models.District.name).filter(models.District.state_id == state_id).all()
    return [{"district_id": d.district_id, "name": d.name} for d in districts]

@router.get("/indicators", response_model=List[schemas.IndicatorResponse])
def get_indicators(db: Session = Depends(get_db), _: None = Depends(dependencies.audit_logger)):
    return db.query(models.Indicator).all()

@router.get("/indicator-values", response_model=List[schemas.IndicatorValueResponse])
def get_indicator_values(
    indicator_id: int, 
    state_id: Optional[int] = None, 
    year: Optional[int] = None,
    db: Session = Depends(get_db), 
    _: None = Depends(dependencies.audit_logger)
):
    query = db.query(models.IndicatorValue).filter(models.IndicatorValue.indicator_id == indicator_id)
    if state_id:
        query = query.filter(models.IndicatorValue.state_id == state_id)
    if year:
        query = query.filter(models.IndicatorValue.year == year)
    return query.all()
