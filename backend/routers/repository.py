from fastapi import APIRouter, Depends, Query, File, UploadFile, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import requests

import models, schemas, dependencies
from database import get_db

router = APIRouter(prefix="/api/repository", tags=["repository"])

def get_embedding_from_api(text: str) -> List[float]:
    # Fallback/Dummy embedding for free-tier constraints if API fails
    dummy_embedding = [0.0] * 384
    try:
        response = requests.post(
            "https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2",
            json={"inputs": text},
            timeout=5
        )
        if response.status_code == 200:
            result = response.json()
            if isinstance(result, list) and len(result) > 0:
                # API might return a nested list
                if isinstance(result[0], list):
                    return result[0]
                return result
    except Exception:
        pass
    return dummy_embedding

@router.post("/upload", response_model=schemas.RepositoryItemResponse)
async def upload_document(
    title: str = Form(...),
    item_type: str = Form(None),
    description: str = Form(None),
    tags: str = Form(None),
    file: UploadFile = File(None),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    import os
    file_path = None
    if file:
        os.makedirs("uploads", exist_ok=True)
        file_path = f"uploads/{file.filename}"
        with open(file_path, "wb") as f:
            f.write(await file.read())
            
    embedding = None
    if description:
        embedding = get_embedding_from_api(description)

    parsed_tags = tags.split(",") if tags else []

    item = models.RepositoryItem(
        title=title,
        item_type=item_type,
        description=description,
        file_path=file_path,
        uploaded_by=current_user.user_id,
        tags=parsed_tags,
        embedding=embedding
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@router.get("/search", response_model=List[schemas.RepositoryItemResponse])
def search_repository(
    q: str, 
    limit: int = 20, 
    offset: int = 0,
    db: Session = Depends(get_db),
    _: None = Depends(dependencies.audit_logger)
):
    query_embedding = get_embedding_from_api(q)
    
    # Vector cosine similarity search
    items = db.query(models.RepositoryItem)\
        .order_by(models.RepositoryItem.embedding.cosine_distance(query_embedding))\
        .limit(limit).offset(offset).all()
        
    return items

@router.get("/{item_id}", response_model=schemas.RepositoryItemResponse)
def get_repository_item(
    item_id: int, 
    db: Session = Depends(get_db),
    _: None = Depends(dependencies.audit_logger)
):
    return db.query(models.RepositoryItem).filter(models.RepositoryItem.item_id == item_id).first()

@router.get("/recommendations/{item_id}", response_model=List[schemas.RepositoryItemResponse])
def get_recommendations(
    item_id: int,
    limit: int = 5,
    db: Session = Depends(get_db),
    _: None = Depends(dependencies.audit_logger)
):
    target_item = db.query(models.RepositoryItem).filter(models.RepositoryItem.item_id == item_id).first()
    if not target_item or not target_item.embedding:
        return []
    
    # Find closest items
    items = db.query(models.RepositoryItem)\
        .filter(models.RepositoryItem.item_id != item_id)\
        .order_by(models.RepositoryItem.embedding.cosine_distance(target_item.embedding))\
        .limit(limit).all()
    return items
