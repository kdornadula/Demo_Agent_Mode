# To run the FastAPI app, use:

# Demo Agent Mode — FastAPI + MongoDB CRUD

This repository is a small demo application showing a FastAPI backend with MongoDB (Motor) and a minimal JavaScript frontend served as static files. It is intended for learning and teaching CRUD APIs.

Quick links
- Frontend UI: http://127.0.0.1:8000/
- OpenAPI / Swagger UI: http://127.0.0.1:8000/docs

Prerequisites
- Python 3.8+ (this project used Python 3.13 during development)
- Docker (to run MongoDB locally via docker-compose)

Setup (development)

1. Create and activate a venv:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Start MongoDB (docker):

```bash
docker-compose up -d
```

4. Start the FastAPI server:

```bash
.venv/bin/python -m uvicorn app.main:app --reload
```

5. Open the UI or docs in your browser.

Files of interest
- `app/main.py` — FastAPI routes and static mount
- `config/db_connection.py` — MongoDB connection (Motor)
- `frontend/` — `index.html`, `app.js`, `styles.css`
- `docker-compose.yml` — MongoDB service for local dev
- `requirements.txt` — Python dependencies

Notes
- This demo stores passwords in plain text for simplicity. For real projects, hash passwords and never return them in API responses.
- The frontend uses fetch() to talk to the backend at the same origin. If you host the frontend separately, update `apiBase` in `frontend/app.js` and configure CORS accordingly.

Teaching materials
- `TEACHING_GUIDE.md` contains detailed teaching notes and exercises. It is excluded from the repo by default (`.gitignore`).

License
- Use as you like for teaching and demos.
