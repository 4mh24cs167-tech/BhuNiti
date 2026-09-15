from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from typing import Optional

import dependencies
from database import get_db

router = APIRouter(prefix="/api/geodata", tags=["geodata"])

@router.get("/states")
def get_states_geojson(db: Session = Depends(get_db), _: None = Depends(dependencies.audit_logger)):
    query = text("""
        SELECT jsonb_build_object(
            'type',     'FeatureCollection',
            'features', jsonb_agg(features.feature)
        )
        FROM (
          SELECT jsonb_build_object(
            'type',       'Feature',
            'id',         state_id,
            'geometry',   ST_AsGeoJSON(ST_Simplify(geometry, 0.01))::jsonb,
            'properties', jsonb_build_object('name', name)
          ) AS feature
          FROM states
        ) features;
    """)
    result = db.execute(query).scalar()
    return result or {"type": "FeatureCollection", "features": []}

@router.get("/districts")
def get_districts_geojson(state_id: int, db: Session = Depends(get_db), _: None = Depends(dependencies.audit_logger)):
    query = text("""
        SELECT jsonb_build_object(
            'type',     'FeatureCollection',
            'features', jsonb_agg(features.feature)
        )
        FROM (
          SELECT jsonb_build_object(
            'type',       'Feature',
            'id',         district_id,
            'geometry',   ST_AsGeoJSON(ST_Simplify(geometry, 0.01))::jsonb,
            'properties', jsonb_build_object('name', name)
          ) AS feature
          FROM districts
          WHERE state_id = :state_id
        ) features;
    """)
    result = db.execute(query, {"state_id": state_id}).scalar()
    return result or {"type": "FeatureCollection", "features": []}
