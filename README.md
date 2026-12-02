# ShiftOptimizer

ShiftOptimizer is a shift-scheduling application for small businesses. This
repository includes a Docker Compose development environment with a React
frontend and a Python FastAPI backend, matching the project charter's planned
architecture.

## Run with Docker

1. Install and start Docker Desktop.
2. Copy `.env.example` to `.env` and set `SUPABASE_URL` and `SUPABASE_KEY`
   using your Supabase project credentials. Compose passes these values to the
   backend container. Leave both blank to run without Supabase; setting only
   one causes the backend to report a configuration error.
3. From the repository root, run:

   ```sh
   docker compose up --build
   ```

4. Open the frontend at [http://localhost:5173](http://localhost:5173).
   The backend health endpoint is available at
   [http://localhost:8000/api/health](http://localhost:8000/api/health).

The frontend development server proxies `/api` requests to the backend
container. Source files are mounted into both containers for live development.
Stop the services with `Ctrl+C`; run `docker compose down` to remove the
containers while preserving the frontend dependency volume.

## Application structure

```text
ShiftOptimizer/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py             # FastAPI app and health endpoint
│   │   └── supabase.py         # Supabase client setup and dependency
│   ├── tests/
│   │   └── test_supabase.py    # Supabase configuration smoke tests
│   ├── .dockerignore
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Welcome page and API status
│   │   ├── main.jsx            # React entry point
│   │   └── style.css
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js          # Proxies /api requests to the backend
├── compose.yaml                # Runs frontend and backend together
├── .env.example                # Supabase environment variable template
├── Project Charter.md
└── README.md
```

## Major milestones

1. **Development foundation — scaffolded.** The React frontend and FastAPI
   backend run as separate Compose services. The frontend displays backend
   connectivity, providing a starting point for feature work.
2. **Employee and manager MVP — planned.** Add employee availability and
   time-off submission, plus a manager dashboard for staffing needs, business
   rules, and reviewing schedules.
3. **Deterministic scheduling engine — planned.** Implement the conflict-free
   constraint solver in C++ and integrate it with the Python API, as targeted
   for Sprint 2 in the charter.
4. **Natural-language assistant — planned.** Connect Google AI Studio to turn
   free-text availability and time-off requests into structured constraints,
   targeted for Sprint 3.
5. **Testing and delivery — planned.** Add automated integration coverage
   (including the charter's 10 Selenium or Playwright system tests) and
   establish the CI/CD workflow for the containerized application.

Run the backend checks from the `backend` directory with
`python -m unittest discover -s tests`.

The backend creates a Supabase client at startup when both `SUPABASE_URL` and
`SUPABASE_KEY` are set. Backend routes can access it through
`get_supabase_client`; missing configuration returns HTTP 503 when a route
requires the client. The health endpoint reports whether the client is
configured, but does not check Supabase connectivity. No database schema or
data-access routes have been added yet. Keep `.env` and the Supabase
server-side key private: `.env` is gitignored, and the key must not be exposed
in frontend code or committed to the repository.