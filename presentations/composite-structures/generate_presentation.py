"""
Generate a complete, visually styled PowerPoint presentation:
  Composite Structures and Their Applications in Automobiles

Target audience : First-year engineering students
Total slides    : 10
Output file     : Composite_Structures_Automobiles.pptx
"""

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

# ---------------------------------------------------------------------------
# Colour palette
# ---------------------------------------------------------------------------
NAVY       = RGBColor(0x0A, 0x16, 0x28)   # #0A1628  Dark navy background
NAVY_LIGHT = RGBColor(0x11, 0x22, 0x40)   # #112240  Content-box background
GOLD       = RGBColor(0xF5, 0xA6, 0x23)   # #F5A623  Title accent / banners
TEAL       = RGBColor(0x00, 0xB4, 0xD8)   # #00B4D8  Highlight / separators
WHITE      = RGBColor(0xFF, 0xFF, 0xFF)   # #FFFFFF  Primary text
GRAY       = RGBColor(0xAA, 0xBB, 0xCC)   # #AABBCC  Footer / secondary text

# ---------------------------------------------------------------------------
# Slide dimensions  (Widescreen 16:9)
# ---------------------------------------------------------------------------
W = Inches(13.33)
H = Inches(7.5)

prs = Presentation()
prs.slide_width  = W
prs.slide_height = H
BLANK = prs.slide_layouts[6]   # Completely blank layout

# ---------------------------------------------------------------------------
# Low-level helpers
# ---------------------------------------------------------------------------

def set_bg(slide):
    """Fill slide background with dark navy."""
    fill = slide.background.fill
    fill.solid()
    fill.fore_color.rgb = NAVY


def add_rect(slide, left, top, width, height, color):
    """Add a solid-colour rectangle (no border)."""
    shape = slide.shapes.add_shape(1, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = color
    shape.line.fill.background()
    return shape


def add_textbox(slide, text, left, top, width, height,
                size=18, bold=False, color=WHITE,
                align=PP_ALIGN.LEFT, wrap=True):
    """Add a textbox with a single styled run."""
    tb = slide.shapes.add_textbox(left, top, width, height)
    tf = tb.text_frame
    tf.word_wrap = wrap
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.name  = "Calibri"
    run.font.size  = Pt(size)
    run.font.bold  = bold
    run.font.color.rgb = color
    return tb

# ---------------------------------------------------------------------------
# Content-slide template
# ---------------------------------------------------------------------------

def content_slide(title, para, bullets):
    """
    Build a standard content slide with:
      - left gold accent bar
      - title in gold
      - teal separator line
      - short paragraph in white
      - navy-light content box with bullet rows
      - gray footer
    """
    slide = prs.slides.add_slide(BLANK)
    set_bg(slide)

    # Left gold accent bar
    add_rect(slide, 0, 0, Inches(0.18), H, GOLD)

    # Title
    add_textbox(slide, title,
                Inches(0.4), Inches(0.2), Inches(12.5), Inches(0.8),
                size=30, bold=True, color=GOLD)

    # Teal separator line beneath title
    add_rect(slide, Inches(0.4), Inches(1.08), Inches(12.5), Inches(0.05), TEAL)

    # Short paragraph
    add_textbox(slide, para,
                Inches(0.55), Inches(1.22), Inches(12.2), Inches(1.1),
                size=15, color=WHITE, wrap=True)

    # Content box background
    add_rect(slide, Inches(0.4), Inches(2.45), Inches(12.5), Inches(4.55), NAVY_LIGHT)

    # Bullet rows
    for i, b in enumerate(bullets):
        # Small teal accent mark
        add_rect(slide,
                 Inches(0.55),
                 Inches(2.65) + i * Inches(0.77) + Inches(0.18),
                 Inches(0.22), Inches(0.07),
                 TEAL)
        # Bullet text
        add_textbox(slide, b,
                    Inches(0.85),
                    Inches(2.6) + i * Inches(0.77),
                    Inches(11.9), Inches(0.65),
                    size=15, color=WHITE)

    # Footer
    add_textbox(slide,
                "Composite Structures in Automobiles",
                Inches(2.5), Inches(7.08), Inches(8), Inches(0.35),
                size=10, color=GRAY, align=PP_ALIGN.CENTER)

    return slide

# ===========================================================================
# SLIDE 1 — Title Slide
# ===========================================================================
slide1 = prs.slides.add_slide(BLANK)
set_bg(slide1)

# Top gold banner
add_rect(slide1, 0, 0, W, Inches(0.55), GOLD)
# Bottom gold banner
add_rect(slide1, 0, H - Inches(0.6), W, Inches(0.6), GOLD)
# Centre teal decorative line
add_rect(slide1, Inches(1.5), Inches(3.65), Inches(10.33), Inches(0.06), TEAL)

# Main title
add_textbox(slide1,
            "Composite Structures and Their\nApplications in Automobiles",
            Inches(1.0), Inches(1.2), Inches(11.33), Inches(1.8),
            size=38, bold=True, color=WHITE, align=PP_ALIGN.CENTER)

# Subtitle
add_textbox(slide1,
            "A Beginner's Guide to Modern Automotive Materials",
            Inches(1.5), Inches(3.9), Inches(10.33), Inches(0.7),
            size=20, bold=False, color=TEAL, align=PP_ALIGN.CENTER)

# Credit line
add_textbox(slide1,
            "Prepared for First-Year Engineering Students",
            Inches(1.5), Inches(4.75), Inches(10.33), Inches(0.55),
            size=16, bold=False, color=GRAY, align=PP_ALIGN.CENTER)

# Footer text inside bottom gold banner
add_textbox(slide1,
            "Department of Mechanical / Automobile Engineering  |  2025–2026",
            Inches(1.5), H - Inches(0.55), Inches(10.33), Inches(0.5),
            size=12, bold=False, color=NAVY, align=PP_ALIGN.CENTER)

# ===========================================================================
# SLIDE 2 — Introduction
# ===========================================================================
content_slide(
    title="Introduction",
    para=(
        "Modern cars are built using advanced materials that are stronger, lighter, and more "
        "efficient than traditional metals. Composite materials are at the heart of this "
        "revolution in the automobile industry, making vehicles safer and more eco-friendly."
    ),
    bullets=[
        "🚗  Cars today use a mix of traditional and advanced materials",
        "🔧  Engineers are always looking for better, lighter, and stronger materials",
        "🌍  Composite materials help make cars safer and more fuel-efficient",
        "📈  The use of composites in cars is growing rapidly every year",
        "💡  Understanding composites is key to modern automotive engineering",
    ],
)

# ===========================================================================
# SLIDE 3 — What is a Composite?
# ===========================================================================
content_slide(
    title="What is a Composite?",
    para=(
        "A composite material is made by combining two or more different materials to get the "
        "best properties of each. Think of it like a recipe — each ingredient adds something "
        "special. The result is stronger and better than any single material alone."
    ),
    bullets=[
        "🧱  Made from two or more different materials combined together",
        "✅  Each material keeps its own properties but works better together",
        "🔬  Common example: Fiberglass = Glass Fibers + Plastic Resin",
        "🌿  Nature also makes composites — wood and bone are natural examples",
        "⚙️  The combination creates a material stronger than its individual parts",
    ],
)

# ===========================================================================
# SLIDE 4 — Types of Composites
# ===========================================================================
content_slide(
    title="Types of Composites",
    para=(
        "There are different types of composites based on the materials used. Each type has "
        "unique strengths and is used in different parts of a car. Knowing the types helps "
        "engineers choose the right material for the right job."
    ),
    bullets=[
        "🧵  Fiber-Reinforced Composites — Strong fibers (carbon/glass) in a plastic/resin base",
        "🪨  Particle-Reinforced Composites — Small particles mixed into a base material",
        "🗂️  Laminate Composites — Layers of different materials stacked together",
        "🌿  Natural Fiber Composites — Plant-based fibers (jute, hemp) in a resin",
        "🏎️  Carbon Fiber Reinforced Polymer (CFRP) — Most popular in high-performance cars",
    ],
)

# ===========================================================================
# SLIDE 5 — Properties of Composites
# ===========================================================================
content_slide(
    title="Properties of Composites",
    para=(
        "Composites have amazing properties that make them perfect for automotive use. They are "
        "light but incredibly strong, making cars faster and more efficient. These materials "
        "also resist heat, rust, and wear much better than regular metals."
    ),
    bullets=[
        "💪  High Strength — Stronger than steel for the same weight",
        "🪶  Lightweight — Significantly lighter than metals like steel or aluminum",
        "🌡️  Heat Resistant — Can handle high temperatures without deforming",
        "🔒  Corrosion Resistant — Does not rust or corrode easily",
        "🔇  Vibration Damping — Reduces noise and vibrations inside the car",
    ],
)

# ===========================================================================
# SLIDE 6 — Why Composites are Used in Automobiles
# ===========================================================================
content_slide(
    title="Why Composites are Used in Automobiles",
    para=(
        "Car manufacturers use composites to make vehicles lighter, safer, and more "
        "fuel-efficient. A lighter car uses less fuel and produces fewer emissions, which is "
        "good for the environment. Composites also allow designers to create sleek and "
        "aerodynamic car shapes."
    ),
    bullets=[
        "⛽  Lighter cars = better fuel economy and lower CO2 emissions",
        "🛡️  Composites absorb crash energy better — improving passenger safety",
        "🌬️  Allows smooth aerodynamic shapes not easily possible with metal",
        "♻️  Some composites are eco-friendly and partially recyclable",
        "💰  Reduces long-term maintenance costs (no rust, less wear and tear)",
    ],
)

# ===========================================================================
# SLIDE 7 — Applications in Automobiles
# ===========================================================================
content_slide(
    title="Applications in Automobiles",
    para=(
        "Composites are used in almost every part of a modern car — from body panels to brake "
        "discs. High-performance sports cars and electric vehicles use the most composites. "
        "Even regular family cars now include composite parts for efficiency and safety."
    ),
    bullets=[
        "🏎️  Body Panels & Hoods — Carbon fiber or fiberglass for lightweight exterior",
        "🏁  Chassis & Frame — CFRP used in Formula 1 cars and electric vehicles",
        "🛞  Brake Discs — Carbon-carbon composites for high-performance braking",
        "💺  Car Seats & Interior — Lightweight composite frames reduce cabin weight",
        "🔋  Battery Enclosures (EVs) — Composites protect and house EV battery packs",
    ],
)

# ===========================================================================
# SLIDE 8 — Advantages
# ===========================================================================
content_slide(
    title="Advantages",
    para=(
        "Composites offer many advantages over traditional materials like steel and aluminum. "
        "They make cars faster, safer, and more eco-friendly all at the same time. These "
        "benefits explain why composites are becoming the material of choice in the automotive "
        "world."
    ),
    bullets=[
        "✅  Much lighter than steel — improves speed and fuel efficiency",
        "✅  Very strong and stiff — improves safety and overall performance",
        "✅  Does not rust or corrode — parts last much longer",
        "✅  Can be easily molded into complex curved shapes",
        "✅  Better energy absorption during crashes — protects passengers",
    ],
)

# ===========================================================================
# SLIDE 9 — Disadvantages
# ===========================================================================
content_slide(
    title="Disadvantages",
    para=(
        "While composites are amazing, they also come with some challenges. They can be "
        "expensive to produce and harder to repair compared to regular metals. Engineers are "
        "actively working on solutions to make composites more affordable and accessible."
    ),
    bullets=[
        "❌  High Cost — Carbon fiber composites are expensive to manufacture",
        "❌  Difficult to Repair — Cannot be easily reshaped or welded like metal",
        "❌  Recycling Challenges — Some composites are difficult to recycle at end-of-life",
        "❌  Strict Quality Control — Manufacturing requires very precise conditions",
        "❌  Brittle Failure — Composites can crack suddenly without much prior warning",
    ],
)

# ===========================================================================
# SLIDE 10 — Conclusion
# ===========================================================================
content_slide(
    title="Conclusion",
    para=(
        "Composite materials have transformed the automobile industry by making cars lighter, "
        "stronger, and more efficient. As technology advances, composites will become cheaper "
        "and even more widely used. The future of automotive engineering is closely tied to "
        "composite materials."
    ),
    bullets=[
        "🏆  Composites are the future of automotive materials",
        "🌱  They help build greener, more sustainable vehicles for tomorrow",
        "🚀  Continuous research is making composites cheaper, stronger, and recyclable",
        "🔧  Engineers today must understand composites to drive innovation forward",
        "🎓  You are now equipped with the basics of composite structures — well done!",
    ],
)

# ===========================================================================
# Save
# ===========================================================================
output_path = "Composite_Structures_Automobiles.pptx"
prs.save(output_path)
print(f"Presentation saved → {output_path}  ({prs.slides.__len__()} slides)")
