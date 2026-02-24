from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api.routers import quotes, settlements, assignments, reports, db_routes

app = FastAPI(title="Admin Trip API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(quotes.router)
app.include_router(settlements.router)
app.include_router(assignments.router)
app.include_router(reports.router)
app.include_router(db_routes.router)


@app.get("/health")
def health_check():
    return {"status": "ok"}
