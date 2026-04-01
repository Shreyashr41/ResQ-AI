# Composite Structures and Their Applications in Automobiles

A professionally styled PowerPoint presentation designed for first-year engineering students, explaining composite materials and their role in modern automobiles.

## Contents

| File | Description |
|------|-------------|
| `generate_presentation.py` | Python script that generates the `.pptx` file |
| `requirements.txt` | Python dependencies |
| `Composite_Structures_Automobiles.pptx` | The generated presentation (ready to open) |

## Slides

1. Title Slide
2. Introduction
3. What is a Composite?
4. Types of Composites
5. Properties of Composites
6. Why Composites are Used in Automobiles
7. Applications in Automobiles
8. Advantages
9. Disadvantages
10. Conclusion

## How to Regenerate the Presentation

### 1. Install dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the generator script

```bash
python generate_presentation.py
```

### 3. Output

The file `Composite_Structures_Automobiles.pptx` will be created (or overwritten) in the current directory.

## Design Specifications

| Property | Value |
|----------|-------|
| Slide Size | 13.33" × 7.5" (Widescreen 16:9) |
| Background | `#0A1628` Dark Navy Blue |
| Title Accent | `#F5A623` Gold/Orange |
| Highlight | `#00B4D8` Teal/Cyan |
| Content Box | `#112240` Lighter Navy |
| Title Font | Calibri Bold, 30–38pt |
| Body Font | Calibri, 15–18pt |

## Requirements

- Python 3.7+
- `python-pptx >= 0.6.21`
