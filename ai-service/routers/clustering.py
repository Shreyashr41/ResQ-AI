"""
Incident Clustering Router
Uses DBSCAN to group incidents into hotspots
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import numpy as np
from sklearn.cluster import DBSCAN
from collections import defaultdict

router = APIRouter()

class IncidentLocation(BaseModel):
    id: str
    lat: float
    lng: float
    severity: Optional[str] = "medium"
    type: Optional[str] = None

class ClusterInput(BaseModel):
    incidents: List[IncidentLocation]
    eps: Optional[float] = 0.01  # ~1km radius
    minSamples: Optional[int] = 2

class Hotspot(BaseModel):
    clusterId: int
    center: dict
    incidents: List[str]
    incidentCount: int
    dominantType: Optional[str]
    severityLevel: str
    radius: float

class ClusterResponse(BaseModel):
    hotspots: List[Hotspot]
    noise: List[str]
    totalClusters: int

def calculate_severity_level(severities: List[str]) -> str:
    """Calculate overall severity for a cluster"""
    priority = {"critical": 4, "high": 3, "medium": 2, "low": 1}
    max_severity = max(severities, key=lambda x: priority.get(x, 0))
    return max_severity

def get_dominant_type(types: List[str]) -> Optional[str]:
    """Get the most common incident type in cluster"""
    if not types:
        return None
    type_counts = defaultdict(int)
    for t in types:
        if t:
            type_counts[t] += 1
    if type_counts:
        return max(type_counts, key=type_counts.get)
    return None

def calculate_radius(points: np.ndarray) -> float:
    """Calculate approximate radius of cluster in km"""
    if len(points) < 2:
        return 0.5
    center = points.mean(axis=0)
    distances = np.sqrt(np.sum((points - center) ** 2, axis=1))
    # Convert to approximate km (1 degree ≈ 111km)
    return float(np.max(distances) * 111)

@router.post("/cluster", response_model=ClusterResponse)
async def cluster_incidents(input_data: ClusterInput):
    """
    Cluster incidents into geographic hotspots using DBSCAN
    
    - **incidents**: List of incidents with location data
    - **eps**: Maximum distance between points (in degrees, ~0.01 = 1km)
    - **minSamples**: Minimum points to form a cluster
    """
    incidents = input_data.incidents
    
    if len(incidents) < 2:
        return ClusterResponse(
            hotspots=[],
            noise=[inc.id for inc in incidents],
            totalClusters=0
        )
    
    # Prepare coordinates
    coordinates = np.array([[inc.lat, inc.lng] for inc in incidents])
    
    # Run DBSCAN
    clustering = DBSCAN(
        eps=input_data.eps,
        min_samples=input_data.minSamples,
        metric='euclidean'
    ).fit(coordinates)
    
    labels = clustering.labels_
    
    # Group incidents by cluster
    clusters = defaultdict(list)
    noise = []
    
    for idx, label in enumerate(labels):
        if label == -1:
            noise.append(incidents[idx].id)
        else:
            clusters[label].append(idx)
    
    # Build hotspot data
    hotspots = []
    for cluster_id, indices in clusters.items():
        cluster_incidents = [incidents[i] for i in indices]
        cluster_coords = coordinates[indices]
        
        center = cluster_coords.mean(axis=0)
        severities = [inc.severity for inc in cluster_incidents]
        types = [inc.type for inc in cluster_incidents]
        
        hotspot = Hotspot(
            clusterId=int(cluster_id),
            center={"lat": float(center[0]), "lng": float(center[1])},
            incidents=[inc.id for inc in cluster_incidents],
            incidentCount=len(cluster_incidents),
            dominantType=get_dominant_type(types),
            severityLevel=calculate_severity_level(severities),
            radius=round(calculate_radius(cluster_coords), 2)
        )
        hotspots.append(hotspot)
    
    # Sort hotspots by incident count
    hotspots.sort(key=lambda x: x.incidentCount, reverse=True)
    
    return ClusterResponse(
        hotspots=hotspots,
        noise=noise,
        totalClusters=len(hotspots)
    )
