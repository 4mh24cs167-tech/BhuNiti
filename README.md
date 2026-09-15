# BhuNiti - National Digital Platform for Land Governance

This repository contains the prototype for BhuNiti, a platform for research, policy innovation, and evidence-based land governance.

## Architecture

- **Backend:** Python 3.11, FastAPI, PostgreSQL 15 + PostGIS + pgvector, scikit-learn, sentence-transformers
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts, Leaflet
- **Infrastructure:** Docker & docker-compose

## Prerequisites

- Docker and Docker Compose installed on your system.

## Setup & Running

1. **Start the containers**
   ```bash
   docker compose up -d
   ```
   This will build and start the PostgreSQL database (`db`), FastAPI server (`backend` on port 8000), and React app (`frontend` on port 5173).

2. **Initialize Database and Seed Data**
   Once the database is healthy (takes ~10-20 seconds), run the seed script to create the schema and populate synthetic data:
   ```bash
   docker compose run --rm backend python seed.py
   ```
   *(Note: This might take a minute as it downloads the sentence-transformers model for embeddings).*

3. **Access the Application**
   - **Frontend UI:** [http://localhost:5173](http://localhost:5173)
   - **API Docs (Swagger):** [http://localhost:8000/docs](http://localhost:8000/docs)

## Default Credentials

To log into the prototype, use the seeded official account:
- **Email:** `admin@bhuniti.gov.in`
- **Password:** `admin123`

## Features Built
- Dashboard with dynamic indicators and line charts
- Map visualization using synthetic GeoJSON data
- Research repository with semantic search via pgvector
- Collaborative workspaces with notes
- Policy Simulator using scikit-learn Linear Regression
- Role-based access control and async audit logging
