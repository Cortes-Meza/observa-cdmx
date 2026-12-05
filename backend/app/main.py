from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
# 1. Importamos el router que creamos en la otra carpeta
from app.api.v1.router import router as api_router

app = FastAPI(
    title="API Observatorio de Cuidado CDMX",
    description="Motor backend para el análisis espacial de riesgo de desplazamiento y cuidados.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Conectamos nuestras rutas espaciales al servidor principal
app.include_router(api_router, prefix="/api/v1/observatorio", tags=["Mapa Interactivo"])

@app.get("/api/health", tags=["Salud del Sistema"])
def health_check():
    return {
        "status": "online", 
        "engine": "FastAPI",
        "message": "El motor del Observatorio de Cuidado está activo."
    }