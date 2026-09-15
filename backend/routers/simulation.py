from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from sklearn.linear_model import LinearRegression
import numpy as np

import models, schemas, dependencies
from database import get_db

router = APIRouter(prefix="/api/simulate", tags=["simulation"])

@router.post("", response_model=schemas.SimulationResponse)
def run_simulation(
    sim_req: schemas.SimulationRequest,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    # Fetch historical data for input and target
    input_data = db.query(models.IndicatorValue).filter(models.IndicatorValue.indicator_id == sim_req.input_indicator_id).all()
    target_data = db.query(models.IndicatorValue).filter(models.IndicatorValue.indicator_id == sim_req.target_indicator_id).all()
    
    # Simple join in python based on district and year
    input_dict = {(d.district_id, d.year): d.value for d in input_data if d.district_id}
    target_dict = {(d.district_id, d.year): d.value for d in target_data if d.district_id}
    
    X = []
    y = []
    for key, val_x in input_dict.items():
        if key in target_dict:
            X.append(float(val_x))
            y.append(float(target_dict[key]))
            
    if len(X) < 2:
        return schemas.SimulationResponse(
            predicted_change_pct=0,
            confidence_note="Not enough historical data to generate an illustrative estimate."
        )
        
    X_arr = np.array(X).reshape(-1, 1)
    y_arr = np.array(y)
    
    model = LinearRegression()
    model.fit(X_arr, y_arr)
    
    # Calculate baseline
    baseline_x = np.mean(X)
    baseline_y = model.predict([[baseline_x]])[0]
    
    # Apply change
    new_x = baseline_x * (1 + sim_req.input_change_pct / 100.0)
    new_y = model.predict([[new_x]])[0]
    
    if baseline_y == 0:
        pct_change = 0
    else:
        pct_change = ((new_y - baseline_y) / baseline_y) * 100

    # Save to history
    run = models.SimulationRun(
        user_id=current_user.user_id,
        input_indicator_id=sim_req.input_indicator_id,
        input_change_pct=sim_req.input_change_pct,
        target_indicator_id=sim_req.target_indicator_id,
        predicted_change_pct=pct_change,
        state_id=sim_req.state_id
    )
    db.add(run)
    db.commit()

    return schemas.SimulationResponse(
        predicted_change_pct=round(pct_change, 2),
        confidence_note="Illustrative estimate based on historical correlation, not a guarantee."
    )

@router.get("/history")
def get_simulation_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    return db.query(models.SimulationRun).filter(models.SimulationRun.user_id == current_user.user_id).order_by(models.SimulationRun.created_at.desc()).all()
