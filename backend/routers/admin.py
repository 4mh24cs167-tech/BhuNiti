from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

import models, dependencies
from database import get_db

router = APIRouter(prefix="/api", tags=["admin"])

@router.get("/export/csv")
def export_csv(
    indicator_id: int,
    state_id: int = None,
    db: Session = Depends(get_db),
    _: None = Depends(dependencies.audit_logger)
):
    query = db.query(models.IndicatorValue).filter(models.IndicatorValue.indicator_id == indicator_id)
    if state_id:
        query = query.filter(models.IndicatorValue.state_id == state_id)
    data = query.all()
    # In a real app, generate actual CSV string/StreamingResponse. 
    # Just returning JSON array for prototyping.
    return [{"year": d.year, "value": float(d.value)} for d in data]

@router.get("/audit/logs")
def get_audit_logs(
    limit: int = 20,
    offset: int = 0,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.require_role(["official", "state_dept"]))
):
    # This endpoint restricts access using require_role
    return db.query(models.AuditLog).order_by(models.AuditLog.timestamp.desc()).limit(limit).offset(offset).all()
