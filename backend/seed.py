import os
import random
import numpy as np
from sqlalchemy import create_engine, text
from sentence_transformers import SentenceTransformer
from passlib.hash import bcrypt

# DATABASE_URL from environment or default
DB_URL = os.getenv("DATABASE_URL", "postgresql://bhuniti:bhuniti_pass@localhost:5432/bhuniti_db")

def create_schema(engine):
    with engine.begin() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS postgis;"))
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector;"))

        schema_sql = """
        -- Geography
        CREATE TABLE IF NOT EXISTS states (
          state_id SERIAL PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          geometry GEOMETRY(MultiPolygon, 4326)
        );

        CREATE TABLE IF NOT EXISTS districts (
          district_id SERIAL PRIMARY KEY,
          state_id INT REFERENCES states(state_id),
          name VARCHAR(100) NOT NULL,
          geometry GEOMETRY(MultiPolygon, 4326)
        );

        -- Indicators (dashboard data)
        CREATE TABLE IF NOT EXISTS indicators (
          indicator_id SERIAL PRIMARY KEY,
          code VARCHAR(50) UNIQUE NOT NULL,       -- 'ULPIN_COVERAGE_PCT'
          name VARCHAR(200) NOT NULL,
          category VARCHAR(50),                    -- 'Digitization' | 'Disputes' | 'Acquisition' | 'Survey'
          unit VARCHAR(30),
          source VARCHAR(100)                      -- 'DILRMP MIS', 'NGDRS Dashboard', 'Synthetic'
        );

        CREATE TABLE IF NOT EXISTS indicator_values (
          id SERIAL PRIMARY KEY,
          indicator_id INT REFERENCES indicators(indicator_id),
          state_id INT REFERENCES states(state_id),
          district_id INT REFERENCES districts(district_id) NULL,
          year INT NOT NULL,
          value NUMERIC NOT NULL,
          UNIQUE(indicator_id, state_id, district_id, year)
        );

        -- Users & roles
        CREATE TABLE IF NOT EXISTS users (
          user_id SERIAL PRIMARY KEY,
          email VARCHAR(150) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          role VARCHAR(30) NOT NULL,               -- 'researcher' | 'official' | 'state_dept' | 'public'
          organization VARCHAR(150),
          created_at TIMESTAMP DEFAULT now()
        );

        -- Research Repository
        CREATE TABLE IF NOT EXISTS repository_items (
          item_id SERIAL PRIMARY KEY,
          title VARCHAR(300) NOT NULL,
          item_type VARCHAR(30),                   -- 'paper' | 'dataset' | 'legal_document' | 'case_study'
          description TEXT,
          file_path VARCHAR(500),
          uploaded_by INT REFERENCES users(user_id),
          tags TEXT[],
          embedding VECTOR(384),                   -- pgvector column, matches MiniLM-L6-v2 dimension
          created_at TIMESTAMP DEFAULT now()
        );
        CREATE INDEX IF NOT EXISTS repo_embedding_idx ON repository_items USING ivfflat (embedding vector_cosine_ops);

        -- Collaborative Workspaces
        CREATE TABLE IF NOT EXISTS workspaces (
          workspace_id SERIAL PRIMARY KEY,
          name VARCHAR(200) NOT NULL,
          created_by INT REFERENCES users(user_id),
          created_at TIMESTAMP DEFAULT now()
        );

        CREATE TABLE IF NOT EXISTS workspace_members (
          workspace_id INT REFERENCES workspaces(workspace_id),
          user_id INT REFERENCES users(user_id),
          role_in_workspace VARCHAR(30),           -- 'owner' | 'editor' | 'viewer'
          PRIMARY KEY (workspace_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS workspace_notes (
          note_id SERIAL PRIMARY KEY,
          workspace_id INT REFERENCES workspaces(workspace_id),
          author_id INT REFERENCES users(user_id),
          content TEXT,
          linked_repository_item INT REFERENCES repository_items(item_id) NULL,
          created_at TIMESTAMP DEFAULT now()
        );

        -- Policy Simulation
        CREATE TABLE IF NOT EXISTS simulation_runs (
          run_id SERIAL PRIMARY KEY,
          user_id INT REFERENCES users(user_id),
          input_indicator_id INT REFERENCES indicators(indicator_id),
          input_change_pct NUMERIC,
          target_indicator_id INT REFERENCES indicators(indicator_id),
          predicted_change_pct NUMERIC,
          state_id INT REFERENCES states(state_id) NULL,
          created_at TIMESTAMP DEFAULT now()
        );

        -- Audit log (security requirement)
        CREATE TABLE IF NOT EXISTS audit_log (
          log_id SERIAL PRIMARY KEY,
          user_id INT REFERENCES users(user_id),
          action VARCHAR(100) NOT NULL,
          endpoint VARCHAR(200),
          query_params JSONB,
          ip_address VARCHAR(45),
          timestamp TIMESTAMP DEFAULT now()
        );
        """
        conn.execute(text(schema_sql))
        print("Schema created successfully.")

def seed_data(engine):
    with engine.begin() as conn:
        res = conn.execute(text("SELECT COUNT(*) FROM states")).scalar()
        if res > 0:
            print("Data already seeded.")
            return
            
        print("Seeding synthetic data...")

        # 1. Seed States and Districts
        # FLAG: using synthetic data for state/district boundaries instead of real government data sources
        states_data = ['Maharashtra', 'Karnataka', 'Gujarat']
        districts_data = {
            'Maharashtra': ['Mumbai', 'Pune', 'Nagpur'],
            'Karnataka': ['Bengaluru', 'Mysuru', 'Hubballi'],
            'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara']
        }
        
        state_ids = {}
        for state in states_data:
            mock_poly = "ST_GeomFromText('MULTIPOLYGON(((77 20, 78 20, 78 21, 77 21, 77 20)))', 4326)"
            result = conn.execute(text(f"INSERT INTO states (name, geometry) VALUES (:name, {mock_poly}) RETURNING state_id"), {"name": state})
            state_id = result.scalar()
            state_ids[state] = state_id
            
            for dist in districts_data[state]:
                mock_dist_poly = "ST_GeomFromText('MULTIPOLYGON(((77.1 20.1, 77.5 20.1, 77.5 20.5, 77.1 20.5, 77.1 20.1)))', 4326)"
                conn.execute(text(f"INSERT INTO districts (state_id, name, geometry) VALUES (:state_id, :name, {mock_dist_poly})"), {"state_id": state_id, "name": dist})
        
        # 2. Indicators
        indicators = [
            {"code": "ULPIN_COVERAGE_PCT", "name": "ULPIN Coverage", "category": "Digitization", "unit": "%", "source": "DILRMP MIS"},
            {"code": "DISPUTE_CASES", "name": "Pending Land Disputes", "category": "Disputes", "unit": "cases", "source": "Synthetic"},
            {"code": "ACQUISITION_DELAY_DAYS", "name": "Avg Delay in Acquisition", "category": "Acquisition", "unit": "days", "source": "Synthetic"},
            {"code": "DIGITIZED_RECORDS_PCT", "name": "Digitized Land Records", "category": "Digitization", "unit": "%", "source": "DILRMP MIS"},
        ]
        
        ind_ids = {}
        for ind in indicators:
            result = conn.execute(text("INSERT INTO indicators (code, name, category, unit, source) VALUES (:code, :name, :category, :unit, :source) RETURNING indicator_id"), ind)
            ind_ids[ind["code"]] = result.scalar()

        # 3. Indicator Values
        # FLAG: using synthetic data (numpy.random.normal) for indicator values
        districts_res = conn.execute(text("SELECT district_id, state_id FROM districts")).fetchall()
        
        for d_id, s_id in districts_res:
            for year in [2021, 2022, 2023]:
                ulpin = min(100, max(0, np.random.normal(60 + (year-2021)*15, 10)))
                conn.execute(text("INSERT INTO indicator_values (indicator_id, state_id, district_id, year, value) VALUES (:i, :s, :d, :y, :v)"),
                            {"i": ind_ids["ULPIN_COVERAGE_PCT"], "s": s_id, "d": d_id, "y": year, "v": round(ulpin, 2)})
                
                disputes = max(0, np.random.normal(5000 - (year-2021)*500, 1000))
                conn.execute(text("INSERT INTO indicator_values (indicator_id, state_id, district_id, year, value) VALUES (:i, :s, :d, :y, :v)"),
                            {"i": ind_ids["DISPUTE_CASES"], "s": s_id, "d": d_id, "y": year, "v": int(disputes)})

        # 4. Mock User
        pwd = bcrypt.hash("admin123")
        conn.execute(text("INSERT INTO users (email, password_hash, role, organization) VALUES (:e, :p, :r, :o)"),
                    {"e": "admin@bhuniti.gov.in", "p": pwd, "r": "official", "o": "Ministry of Rural Development"})

        # 5. Repository Items (embeddings)
        print("Generating embeddings for repository items...")
        model = SentenceTransformer('all-MiniLM-L6-v2')
        
        repo_items = [
            ("Impact of ULPIN on Land Disputes", "paper", "A detailed study on how ULPIN reduces property conflicts.", "dataset"),
            ("National Land Monetization Pipeline", "dataset", "Dataset regarding surplus government land available for monetization.", "economy"),
            ("SVAMITVA Scheme Guidelines 2021", "legal_document", "Official guidelines for surveying village populations.", "policy"),
            ("Drone Surveying Efficacy in Maharashtra", "case_study", "Case study measuring time saved using drones for land parcel mapping in rural Maharashtra.", "technology")
        ]
        
        for title, itype, desc, tag in repo_items:
            embedding = model.encode(desc).tolist()
            emb_str = f"[{','.join(map(str, embedding))}]"
            conn.execute(text("INSERT INTO repository_items (title, item_type, description, tags, embedding) VALUES (:t, :it, :d, :tag, :emb)"),
                        {"t": title, "it": itype, "d": desc, "tag": [tag], "emb": emb_str})

        print("Seeding completed successfully.")

if __name__ == "__main__":
    engine = create_engine(DB_URL)
    create_schema(engine)
    seed_data(engine)
