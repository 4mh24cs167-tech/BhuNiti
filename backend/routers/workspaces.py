from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from pydantic import BaseModel

import models, schemas, dependencies
from database import get_db

router = APIRouter(prefix="/api/workspaces", tags=["workspaces"])

class WorkspaceCreate(BaseModel):
    name: str

class MemberAdd(BaseModel):
    user_id: int
    role: str

class NoteCreate(BaseModel):
    content: str
    linked_repository_item: int = None

@router.post("", response_model=schemas.WorkspaceResponse)
def create_workspace(
    ws: WorkspaceCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    workspace = models.Workspace(name=ws.name, created_by=current_user.user_id)
    db.add(workspace)
    db.commit()
    db.refresh(workspace)
    
    # Add creator as owner
    member = models.WorkspaceMember(workspace_id=workspace.workspace_id, user_id=current_user.user_id, role_in_workspace="owner")
    db.add(member)
    db.commit()
    
    return workspace

@router.get("", response_model=List[schemas.WorkspaceResponse])
def list_workspaces(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    return db.query(models.Workspace).join(models.WorkspaceMember).filter(models.WorkspaceMember.user_id == current_user.user_id).all()

@router.post("/{workspace_id}/members")
def add_member(
    workspace_id: int,
    member: MemberAdd,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    # Authorization checks omitted for brevity (ensure current user is owner)
    new_member = models.WorkspaceMember(workspace_id=workspace_id, user_id=member.user_id, role_in_workspace=member.role)
    db.add(new_member)
    db.commit()
    return {"status": "success"}

@router.post("/{workspace_id}/notes")
def create_note(
    workspace_id: int,
    note: NoteCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    new_note = models.WorkspaceNote(
        workspace_id=workspace_id,
        author_id=current_user.user_id,
        content=note.content,
        linked_repository_item=note.linked_repository_item
    )
    db.add(new_note)
    db.commit()
    return {"status": "success"}

@router.get("/{workspace_id}/notes")
def get_notes(
    workspace_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(dependencies.get_current_user),
    _: None = Depends(dependencies.audit_logger)
):
    return db.query(models.WorkspaceNote).filter(models.WorkspaceNote.workspace_id == workspace_id).all()
