"""
NLP Processing Router
Extracts keywords, entities, and classifies incident text
"""

from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional
import re

router = APIRouter()

class TextInput(BaseModel):
    text: str
    extractEntities: Optional[bool] = True

class NLPResponse(BaseModel):
    keywords: List[str]
    incidentType: Optional[str]
    urgencyIndicators: List[str]
    locations: List[str]
    numbers: List[dict]
    sentiment: str

# Keyword categories
INCIDENT_KEYWORDS = {
    "fire": ["fire", "burning", "flames", "smoke", "blaze", "inferno", "arson"],
    "flood": ["flood", "flooding", "water", "submerged", "overflow", "deluge", "inundation"],
    "accident": ["accident", "crash", "collision", "wreck", "hit", "impact", "pile-up"],
    "earthquake": ["earthquake", "quake", "tremor", "seismic", "shaking", "magnitude"],
    "medical": ["injured", "hurt", "wound", "bleeding", "unconscious", "cardiac", "stroke"],
    "structural": ["collapse", "collapsed", "falling", "unstable", "damaged", "destroyed"],
    "weather": ["storm", "tornado", "hurricane", "lightning", "hail", "wind", "cyclone"],
    "hazmat": ["chemical", "toxic", "spill", "leak", "contamination", "radiation", "gas"]
}

URGENCY_WORDS = [
    "urgent", "emergency", "critical", "immediate", "now", "quickly",
    "asap", "help", "rescue", "trapped", "dying", "severe", "major",
    "spreading", "escalating", "worsening"
]

LOCATION_PATTERNS = [
    r'\b\d+\s+[\w\s]+(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln)\b',
    r'\b(?:near|at|on|by)\s+[\w\s]+(?:building|center|mall|hospital|school|park)\b',
    r'\b(?:north|south|east|west)\s+[\w\s]+\b',
    r'\bblock\s+\d+\b'
]

def extract_keywords(text: str) -> List[str]:
    """Extract relevant disaster-related keywords"""
    text_lower = text.lower()
    found_keywords = []
    
    for category, keywords in INCIDENT_KEYWORDS.items():
        for keyword in keywords:
            if keyword in text_lower and keyword not in found_keywords:
                found_keywords.append(keyword)
    
    return found_keywords

def detect_incident_type(text: str) -> Optional[str]:
    """Detect the primary incident type"""
    text_lower = text.lower()
    type_scores = {}
    
    for incident_type, keywords in INCIDENT_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            type_scores[incident_type] = score
    
    if type_scores:
        return max(type_scores, key=type_scores.get)
    return None

def extract_urgency(text: str) -> List[str]:
    """Extract urgency indicators"""
    text_lower = text.lower()
    return [word for word in URGENCY_WORDS if word in text_lower]

def extract_locations(text: str) -> List[str]:
    """Extract location mentions from text"""
    locations = []
    for pattern in LOCATION_PATTERNS:
        matches = re.findall(pattern, text, re.IGNORECASE)
        locations.extend(matches)
    return list(set(locations))

def extract_numbers(text: str) -> List[dict]:
    """Extract numbers with context"""
    numbers = []
    
    # People patterns
    people_patterns = [
        (r'(\d+)\s*(?:people|persons|individuals|victims|casualties)', 'people_affected'),
        (r'(\d+)\s*(?:injured|hurt|wounded)', 'injured'),
        (r'(\d+)\s*(?:trapped|stuck|stranded)', 'trapped'),
        (r'(\d+)\s*(?:missing)', 'missing'),
        (r'(\d+)\s*(?:dead|deceased|fatalities)', 'fatalities')
    ]
    
    for pattern, context in people_patterns:
        matches = re.findall(pattern, text, re.IGNORECASE)
        for match in matches:
            numbers.append({"value": int(match), "context": context})
    
    return numbers

def analyze_sentiment(text: str) -> str:
    """Simple sentiment analysis for urgency"""
    text_lower = text.lower()
    
    critical_words = ["critical", "severe", "catastrophic", "devastating", "fatal", "deadly"]
    urgent_words = ["urgent", "emergency", "immediate", "serious"]
    moderate_words = ["warning", "moderate", "caution", "alert"]
    
    if any(word in text_lower for word in critical_words):
        return "critical"
    elif any(word in text_lower for word in urgent_words):
        return "urgent"
    elif any(word in text_lower for word in moderate_words):
        return "warning"
    return "normal"

@router.post("/nlp", response_model=NLPResponse)
async def process_text(input_data: TextInput):
    """
    Process incident text with NLP
    
    - **text**: The incident description to analyze
    - **extractEntities**: Whether to extract named entities
    """
    text = input_data.text
    
    return NLPResponse(
        keywords=extract_keywords(text),
        incidentType=detect_incident_type(text),
        urgencyIndicators=extract_urgency(text),
        locations=extract_locations(text),
        numbers=extract_numbers(text),
        sentiment=analyze_sentiment(text)
    )
