import warnings
warnings.filterwarnings("ignore", message=".*'crypt'.*")

# passlib + bcrypt 4.x compat shim
import bcrypt
if not hasattr(bcrypt, "__about__"):
    import types
    bcrypt.__about__ = types.SimpleNamespace(__version__=bcrypt.__version__)  # type: ignore

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from db import Base, engine
from routers.auth_router          import router as auth_router
from routers.doctors_router       import router as doctors_router
from routers.patients_router      import router as patients_router
from routers.appointments_router  import router as appointments_router
from routers.prescriptions_router import router as prescriptions_router
from routers.records_router       import router as records_router
from routers.vitals_router        import router as vitals_router
from routers.notifications_router import router as notifications_router
from routers.chat_router          import router as chat_router
from routers.users_router         import router as users_router

load_dotenv()

app = FastAPI(
    title="Diabetes Management System API",
    version="1.0.0",
    description="REST API powering the DMS Next.js frontend with Ollama AI integration.",
)

# Create database tables on startup
Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(doctors_router)
app.include_router(patients_router)
app.include_router(appointments_router)
app.include_router(prescriptions_router)
app.include_router(records_router)
app.include_router(vitals_router)
app.include_router(notifications_router)
app.include_router(chat_router)


@app.get("/health", tags=["health"])
def health():
    return {"status": "ok"}
