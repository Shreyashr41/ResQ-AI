"""
ResQ-AI - AI Microservice
FastAPI server for severity scoring, NLP, clustering, and resource recommendations
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import severity, nlp, clustering, recommendations

app = FastAPI(
    title="ResQ-AI Intelligence Service",
    description="AI-powered disaster response intelligence",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(severity.router, prefix="/api/ai", tags=["Severity"])
app.include_router(nlp.router, prefix="/api/ai", tags=["NLP"])
app.include_router(clustering.router, prefix="/api/ai", tags=["Clustering"])
app.include_router(recommendations.router, prefix="/api/ai", tags=["Recommendations"])

@app.get("/")
async def root():
    return {"message": "ResQ-AI Intelligence Service is running", "status": "healthy"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ai-microservice"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
