import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

from app.routers import orders, products, vendor  # noqa: E402

app = FastAPI(title="Nookmarket API", version="1.0.0")

allowed_origins = os.environ.get("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(products.router)
app.include_router(orders.router)
app.include_router(vendor.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "nookmarket-api"}


@app.get("/health")
def health():
    return {"status": "healthy"}
