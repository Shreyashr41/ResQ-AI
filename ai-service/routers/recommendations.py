"""
Resource Recommendation Router
Suggests nearest and most suitable resources for incidents
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import math

router = APIRouter()

class Location(BaseModel):
    lat: float
    lng: float

class Resource(BaseModel):
    id: str
    type: str
    location: Location
    available: bool = True
    capacity: Optional[int] = 1

class Incident(BaseModel):
    id: str
    type: str
    severity: str
    location: Location
    peopleAffected: Optional[int] = 0

class RecommendationInput(BaseModel):
    incident: Incident
    resources: List[Resource]
    maxRecommendations: Optional[int] = 5

class RecommendedResource(BaseModel):
    resourceId: str
    resourceType: str
    distance: float
    estimatedTime: int  # minutes
    suitabilityScore: float
    reason: str

class RecommendationResponse(BaseModel):
    incidentId: str
    recommendations: List[RecommendedResource]
    urgencyLevel: str
    minimumResources: int

# Resource type suitability for incident types
RESOURCE_SUITABILITY = {
    "fire": {
        "firetruck": 1.0,
        "ambulance": 0.7,
        "rescue_team": 0.8,
        "police": 0.5,
        "helicopter": 0.6
    },
    "flood": {
        "rescue_team": 1.0,
        "boat": 1.0,
        "helicopter": 0.9,
        "ambulance": 0.6,
        "firetruck": 0.4
    },
    "accident": {
        "ambulance": 1.0,
        "police": 0.9,
        "firetruck": 0.6,
        "rescue_team": 0.7,
        "tow_truck": 0.5
    },
    "earthquake": {
        "rescue_team": 1.0,
        "ambulance": 0.9,
        "firetruck": 0.7,
        "helicopter": 0.8,
        "heavy_equipment": 0.9
    },
    "medical": {
        "ambulance": 1.0,
        "helicopter": 0.8,
        "police": 0.4,
        "rescue_team": 0.5
    },
    "hazmat": {
        "hazmat_team": 1.0,
        "firetruck": 0.7,
        "ambulance": 0.6,
        "police": 0.5
    }
}

# Severity multipliers for resource count
SEVERITY_RESOURCE_COUNT = {
    "critical": 4,
    "high": 3,
    "medium": 2,
    "low": 1
}

def haversine_distance(loc1: Location, loc2: Location) -> float:
    """Calculate distance between two points in km"""
    R = 6371  # Earth's radius in km
    
    lat1, lon1 = math.radians(loc1.lat), math.radians(loc1.lng)
    lat2, lon2 = math.radians(loc2.lat), math.radians(loc2.lng)
    
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    
    a = math.sin(dlat/2)**2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon/2)**2
    c = 2 * math.asin(math.sqrt(a))
    
    return R * c

def estimate_travel_time(distance_km: float, resource_type: str) -> int:
    """Estimate travel time in minutes based on resource type"""
    # Average speeds in km/h
    speeds = {
        "helicopter": 200,
        "ambulance": 60,
        "firetruck": 50,
        "police": 70,
        "rescue_team": 45,
        "boat": 30,
        "default": 40
    }
    
    speed = speeds.get(resource_type, speeds["default"])
    # Add 5 minutes for dispatch/preparation
    return int((distance_km / speed) * 60) + 5

def calculate_suitability(resource: Resource, incident: Incident, distance: float) -> tuple:
    """Calculate suitability score and reason"""
    base_suitability = RESOURCE_SUITABILITY.get(
        incident.type, {}
    ).get(resource.type, 0.3)
    
    # Distance factor (closer is better, max 20km considered ideal)
    distance_factor = max(0, 1 - (distance / 50))
    
    # Availability bonus
    availability_bonus = 0.2 if resource.available else -0.5
    
    # Calculate final score
    score = (base_suitability * 0.5) + (distance_factor * 0.3) + (availability_bonus * 0.2)
    score = max(0, min(1, score))
    
    # Generate reason
    reasons = []
    if base_suitability >= 0.8:
        reasons.append(f"highly suitable for {incident.type}")
    elif base_suitability >= 0.5:
        reasons.append(f"suitable for {incident.type}")
    
    if distance < 5:
        reasons.append("very close proximity")
    elif distance < 15:
        reasons.append("nearby location")
    
    if resource.available:
        reasons.append("immediately available")
    else:
        reasons.append("currently busy")
    
    reason = "; ".join(reasons) if reasons else "available resource"
    
    return round(score, 2), reason.capitalize()

@router.post("/recommend", response_model=RecommendationResponse)
async def recommend_resources(input_data: RecommendationInput):
    """
    Recommend optimal resources for an incident
    
    - **incident**: The incident needing resources
    - **resources**: Available resources to choose from
    - **maxRecommendations**: Maximum number of recommendations
    """
    incident = input_data.incident
    resources = input_data.resources
    
    # Calculate recommendations
    recommendations = []
    
    for resource in resources:
        distance = haversine_distance(incident.location, resource.location)
        travel_time = estimate_travel_time(distance, resource.type)
        suitability, reason = calculate_suitability(resource, incident, distance)
        
        recommendations.append(RecommendedResource(
            resourceId=resource.id,
            resourceType=resource.type,
            distance=round(distance, 2),
            estimatedTime=travel_time,
            suitabilityScore=suitability,
            reason=reason
        ))
    
    # Sort by suitability score (primary) and distance (secondary)
    recommendations.sort(key=lambda x: (-x.suitabilityScore, x.distance))
    
    # Limit recommendations
    recommendations = recommendations[:input_data.maxRecommendations]
    
    # Determine minimum resources needed
    min_resources = SEVERITY_RESOURCE_COUNT.get(incident.severity, 1)
    if incident.peopleAffected:
        min_resources = max(min_resources, (incident.peopleAffected // 10) + 1)
    
    return RecommendationResponse(
        incidentId=incident.id,
        recommendations=recommendations,
        urgencyLevel=incident.severity,
        minimumResources=min_resources
    )
