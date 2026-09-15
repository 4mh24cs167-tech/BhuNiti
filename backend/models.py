from sqlalchemy import Column, Integer, String, Numeric, ForeignKey, TIMESTAMP, Text, text, JSON
from sqlalchemy.orm import relationship
from geoalchemy2 import Geometry
from pgvector.sqlalchemy import Vector
from database import Base
from sqlalchemy.dialects.postgresql import ARRAY

class State(Base):
    __tablename__ = "states"
    state_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    geometry = Column(Geometry("MULTIPOLYGON", srid=4326))

class District(Base):
    __tablename__ = "districts"
    district_id = Column(Integer, primary_key=True, index=True)
    state_id = Column(Integer, ForeignKey("states.state_id"))
    name = Column(String(100), nullable=False)
    geometry = Column(Geometry("MULTIPOLYGON", srid=4326))
    state = relationship("State")

class Indicator(Base):
    __tablename__ = "indicators"
    indicator_id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, nullable=False)
    name = Column(String(200), nullable=False)
    category = Column(String(50))
    unit = Column(String(30))
    source = Column(String(100))

class IndicatorValue(Base):
    __tablename__ = "indicator_values"
    id = Column(Integer, primary_key=True, index=True)
    indicator_id = Column(Integer, ForeignKey("indicators.indicator_id"))
    state_id = Column(Integer, ForeignKey("states.state_id"))
    district_id = Column(Integer, ForeignKey("districts.district_id"), nullable=True)
    year = Column(Integer, nullable=False)
    value = Column(Numeric, nullable=False)

class User(Base):
    __tablename__ = "users"
    user_id = Column(Integer, primary_key=True, index=True)
    email = Column(String(150), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(30), nullable=False)
    organization = Column(String(150))
    created_at = Column(TIMESTAMP, server_default=text("now()"))

class RepositoryItem(Base):
    __tablename__ = "repository_items"
    item_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(300), nullable=False)
    item_type = Column(String(30))
    description = Column(Text)
    file_path = Column(String(500))
    uploaded_by = Column(Integer, ForeignKey("users.user_id"))
    tags = Column(ARRAY(Text))
    embedding = Column(Vector(384))
    created_at = Column(TIMESTAMP, server_default=text("now()"))

class Workspace(Base):
    __tablename__ = "workspaces"
    workspace_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(200), nullable=False)
    created_by = Column(Integer, ForeignKey("users.user_id"))
    created_at = Column(TIMESTAMP, server_default=text("now()"))

class WorkspaceMember(Base):
    __tablename__ = "workspace_members"
    workspace_id = Column(Integer, ForeignKey("workspaces.workspace_id"), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), primary_key=True)
    role_in_workspace = Column(String(30))

class WorkspaceNote(Base):
    __tablename__ = "workspace_notes"
    note_id = Column(Integer, primary_key=True, index=True)
    workspace_id = Column(Integer, ForeignKey("workspaces.workspace_id"))
    author_id = Column(Integer, ForeignKey("users.user_id"))
    content = Column(Text)
    linked_repository_item = Column(Integer, ForeignKey("repository_items.item_id"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=text("now()"))

class SimulationRun(Base):
    __tablename__ = "simulation_runs"
    run_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"))
    input_indicator_id = Column(Integer, ForeignKey("indicators.indicator_id"))
    input_change_pct = Column(Numeric)
    target_indicator_id = Column(Integer, ForeignKey("indicators.indicator_id"))
    predicted_change_pct = Column(Numeric)
    state_id = Column(Integer, ForeignKey("states.state_id"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=text("now()"))

class AuditLog(Base):
    __tablename__ = "audit_log"
    log_id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    action = Column(String(100), nullable=False)
    endpoint = Column(String(200))
    query_params = Column(JSON)
    ip_address = Column(String(45))
    timestamp = Column(TIMESTAMP, server_default=text("now()"))
