"""
Severity Scoring Router
Analyzes incident data and returns severity score (0-100)
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional
import re

router = APIRouter()

class IncidentInput(BaseModel):
    description: str
    type: Optional[str] = None
    peopleAffected: Optional[int] = 0
    location: Optional[dict] = None

class SeverityResponse(BaseModel):
    score: int
    level: str
    factors: list
    confidence: float

# Severity keywords with weights
SEVERITY_KEYWORDS = {
    "critical": {
        "explosion": 25, "collapse": 25, "trapped": 20, "mass casualty": 30,
        "nuclear": 30, "chemical spill": 25, "tsunami": 30, "earthquake": 25,
        "active shooter": 30, "terrorist": 30, "multiple fatalities": 30
    },
    "high": {
        "fire": 15, "flood": 15, "injured": 12, "emergency": 10,
        "accident": 12, "severe": 15, "major": 12, "spreading": 15,
        "evacuation": 15, "rescue needed": 18, "building fire": 18
    },
    "medium": {
        "damage": 8, "warning": 6, "moderate": 5, "minor injury": 5,
        "power outage": 6, "road blocked": 5, "small fire": 7, "leak": 6
    },
    "low": {
        "minor": 3, "small": 2, "contained": 2, "stable": 1, "resolved": 1
    }
}

# Incident type base scores
TYPE_SCORES = {
    "fire": 40,
    "flood": 35,
    "earthquake": 50,
    "accident": 30,
    "medical": 25,
    "hazmat": 45,
    "structural": 40,
    "weather": 30
}

def calculate_severity_score(incident: IncidentInput) -> SeverityResponse:
    """Calculate severity score based on multiple factors"""
    score = 0
    factors = []
    
    description = incident.description.lower()
    
    # Factor 1: Keyword analysis
    keyword_score = 0
    detected_keywords = []
    
    for level, keywords in SEVERITY_KEYWORDS.items():
        for keyword, weight in keywords.items():
            if keyword in description:
                keyword_score += weight
                detected_keywords.append(f"{keyword} (+{weight})")
    
    keyword_score = min(keyword_score, 50)  # Cap at 50
    score += keyword_score
    if detected_keywords:
        factors.append(f"Keywords detected: {', '.join(detected_keywords[:5])}")
    
    # Factor 2: Incident type
    if incident.type:
        type_score = TYPE_SCORES.get(incident.type.lower(), 20)
        score += type_score * 0.3
        factors.append(f"Incident type '{incident.type}' (+{int(type_score * 0.3)})")
    
    # Factor 3: People affected
    people = incident.peopleAffected or 0
    if people > 100:
        people_score = 30
    elif people > 50:
        people_score = 25
    elif people > 20:
        people_score = 20
    elif people > 10:
        people_score = 15
    elif people > 5:
        people_score = 10
    elif people > 0:
        people_score = 5
    else:
        people_score = 0
    
    score += people_score
    if people > 0:
        factors.append(f"{people} people affected (+{people_score})")
    
    # Normalize score to 0-100
    score = min(max(int(score), 0), 100)
    
    # Determine level
    if score >= 75:
        level = "critical"
    elif score >= 50:
        level = "high"
    elif score >= 25:
        level = "medium"
    else:
        level = "low"
    
    # Calculate confidence based on available data
    confidence = 0.5
    if incident.description:
        confidence += 0.2
    if incident.type:
        confidence += 0.15
    if incident.peopleAffected:
        confidence += 0.15
    
    return SeverityResponse(
        score=score,
        level=level,
        factors=factors,
        confidence=round(confidence, 2)
    )

@router.post("/severity", response_model=SeverityResponse)
async def analyze_severity(incident: IncidentInput):
    """
    Analyze incident and return severity score (0-100)
    
    - **description**: Text description of the incident
    - **type**: Type of incident (fire, flood, accident, etc.)
    - **peopleAffected**: Number of people affected
    """
    return calculate_severity_score(incident)
