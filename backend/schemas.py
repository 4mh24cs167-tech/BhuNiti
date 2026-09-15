from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    email: EmailStr
    role: str
    organization: Optional[str] = None

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    user_id: int
    created_at: datetime
    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class IndicatorBase(BaseModel):
    code: str
    name: str
    category: Optional[str] = None
    unit: Optional[str] = None
    source: Optional[str] = None

class IndicatorResponse(IndicatorBase):
    indicator_id: int
    class Config:
        orm_mode = True

class IndicatorValueResponse(BaseModel):
    id: int
    indicator_id: int
    state_id: int
    district_id: Optional[int]
    year: int
    value: float
    class Config:
        orm_mode = True

class SimulationRequest(BaseModel):
    input_indicator_id: int
    input_change_pct: float
    target_indicator_id: int
    state_id: Optional[int] = None

class SimulationResponse(BaseModel):
    predicted_change_pct: float
    confidence_note: str

class RepositoryItemBase(BaseModel):
    title: str
    item_type: Optional[str] = None
    description: Optional[str] = None
    tags: Optional[List[str]] = []

class RepositoryItemResponse(RepositoryItemBase):
    item_id: int
    file_path: Optional[str] = None
    uploaded_by: Optional[int] = None
    created_at: datetime
    class Config:
        orm_mode = True

class WorkspaceBase(BaseModel):
    name: str

class WorkspaceResponse(WorkspaceBase):
    workspace_id: int
    created_by: int
    created_at: datetime
    class Config:
        orm_mode = True
