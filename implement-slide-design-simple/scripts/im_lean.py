"""
im_lean.py: minimal helper for Implement Consulting Group PowerPoint slides.

Opens the bundled 52-layout template, adds core slides that match legacy
Implement slides exactly, and provides the palette plus a few editable
primitives. Everything else you compose yourself with python-pptx.

Geometry is in CSS pixels on the template's 1280 x 720 canvas
(origin top-left, 1 px = 9525 EMU). Font sizes are in points.

    import sys, glob
    sys.path.insert(0, glob.glob("/mnt/skills/*/implement-slide-design-simple/scripts")[0])
    from im_lean import *

    prs = new_deck()
    s = add_core_slide(prs, "Sovereignty vs simplicity | You have three options")  # tag goes bold
    add_panel(s, CONTENT_FRAME["left"], CONTENT_FRAME["top"], 380, 200,
              fill=COLORS["BLUE_GREEN_12"], text="Option A")
    prs.save("deck.pptx")
"""

import re
from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt

SKILL_DIR = Path(__file__).resolve().parent.parent
ASSET_DIR = SKILL_DIR / "assets"
TEMPLATE = ASSET_DIR / "implement-template.pptx"
ICON_DIR = ASSET_DIR / "icons"
PERSONA_FILE = ASSET_DIR / "personas.json"
LOGO_DIR = ASSET_DIR / "logos"

EMU_PER_PX = 9525


def px(value):
    """CSS pixels -> EMU."""
    return Emu(int(round(float(value) * EMU_PER_PX)))


# ------------------------------------------------------------------ colors --

COLORS = {
    "BLUE_GREEN": "67817F",
    "GREEN_GREY": "B9C7C2",
    "IM_BLACK": "1F2023",
    "ASH_GREY": "30373B",
    "GREY": "A8A5A1",
    "EGG": "F8F5E7",
    "WHITE": "FFFFFF",
    # restricted: use only on explicit request
    "DEEP_RED": "451F23",
    "PIGGY": "E1C1B5",
    "BROWN": "9A6E44",
    "YELLOW": "E4B73C",
    # convenience tints of BLUE_GREEN
    "BLUE_GREEN_60": "A4B3B2",
    "BLUE_GREEN_30": "D1D9D8",
    "BLUE_GREEN_12": "EDF0F0",
}
INK = COLORS["IM_BLACK"]
INK_LIGHT = COLORS["EGG"]

OFFICIAL_TINTS = {
    "BLUE_GREEN": {100: "67817F", 60: "A4B3B2", 30: "D1D9D8", 12: "EDF0F0"},
    "GREEN_GREY": {100: "B9C7C2", 60: "D5DDDA", 30: "EAEEEC", 12: "F7F9F8"},
    "ASH_GREY": {100: "30373B", 60: "838789", 30: "C0C3C4", 12: "E6E7E8"},
    "IM_BLACK": {100: "1F2023", 60: "797A7B", 30: "BCBCBD", 12: "E4E4E5"},
    "DEEP_RED": {100: "451F23", 60: "8F797B", 30: "C7BCBD", 12: "E9E5E5"},
    "PIGGY": {100: "E1C1B5", 60: "EDDAD3", 30: "F6ECE9", 12: "FBF7F6"},
    "BROWN": {100: "9A6E44", 60: "C2A88F", 30: "E1D3C7", 12: "F3EDE7"},
    "YELLOW": {100: "E4B73C", 60: "EFD48A", 30: "F7EAC4", 12: "FCF6E6"},
}


def tint(color="BLUE_GREEN", pct=60):
    """Official nuance when one exists, otherwise mix toward white."""
    official = OFFICIAL_TINTS.get(color, {}).get(int(pct))
    if official:
        return official
    h = COLORS.get(color, color).lstrip("#")
    if not re.fullmatch(r"[0-9a-fA-F]{6}", h):
        raise ValueError(f"Expected a six-digit hex color, received: {color}")
    f = float(pct) / 100.0
    if not 0 <= f <= 1:
        raise ValueError(f"Tint percent must be 0-100, received: {pct}")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    mix = lambda c: round(c * f + 255 * (1 - f))
    return f"{mix(r):02X}{mix(g):02X}{mix(b):02X}"


def shade(color="BLUE_GREEN", pct=85):
    """Mix toward black: pct=100 is the colour itself, lower is darker.
    Use for tone-in-tone type or forms on a mid or dark field."""
    h = COLORS.get(color, color).lstrip("#")
    f = float(pct) / 100.0
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    return "".join(f"{round(c * f):02X}" for c in (r, g, b))


def ladder(color="BLUE_GREEN", steps=(100, 60, 30, 12)):
    return [tint(color, s) for s in steps]


def _rgb(color):
    return RGBColor.from_string(COLORS.get(color, color).lstrip("#").upper())


# ---------------------------------------------------------------- geometry --

CANVAS = {"width": 1280, "height": 720}

# Master guides. PowerPoint stores guide positions in eighth-points; at 96 DPI
# divide by 6 to get CSS pixels.
GUIDES = {
    "left": 166 / 6,          # 27.667
    "right": 7514 / 6,        # 1252.333
    "title_top": 170 / 6,     # 28.333
    "title_bottom": 606 / 6,  # 101.0
    "content_top": 1025 / 6,  # 170.833
    "content_bottom": 3979 / 6,  # 663.167
    "footer_guide": 4149 / 6,
    "footer_top": 6501600 / EMU_PER_PX,  # the Notes placeholder row, 682.5
}

# From slideMaster1.xml, inherited by Title Only (slideLayout13.xml).
# Keep the small native offset from the title guide; do not round or re-centre.
TITLE_FRAME = {
    "left": 263525 / EMU_PER_PX,    # 27.667
    "top": 272416 / EMU_PER_PX,     # 28.600
    "width": 10659151 / EMU_PER_PX,  # 1119.071
    "height": 689796 / EMU_PER_PX,  # 72.420
}
CONTENT_FRAME = {
    "left": GUIDES["left"],
    "top": GUIDES["content_top"],
    "width": GUIDES["right"] - GUIDES["left"],
    "height": GUIDES["content_bottom"] - GUIDES["content_top"],
}
# Where the master's own IM mark renders. The master stores it as a landscape
# freeform rotated 90 degrees, so the visible frame is portrait: its right edge
# lands on the right guide. Only place a mark yourself when the inherited one is
# invisible (dark or full-bleed slide).
IM_MARK_FRAME = {
    "left": 1236.06,
    "top": 28.59,
    "width": 16.23,
    "height": 36.76,
}

TITLE_PT = 24  # template headline size
TITLE_LINE_SPACING = 0.93


# ------------------------------------------------------------------- deck ---

def new_deck(template=TEMPLATE):
    """Open the Implement template with its seed slides removed."""
    prs = Presentation(str(template))
    for i in range(len(prs.slides) - 1, -1, -1):
        rId = prs.slides._sldIdLst[i].rId
        prs.part.drop_rel(rId)
        del prs.slides._sldIdLst[i]
    return prs


def list_layouts(prs=None):
    prs = prs or Presentation(str(TEMPLATE))
    return [l.name for m in prs.slide_masters for l in m.slide_layouts]


def get_layout(prs, name):
    want = str(name).strip().lower()
    for m in prs.slide_masters:
        for l in m.slide_layouts:
            if l.name.strip().lower() == want:
                return l
    raise KeyError(f"No layout named '{name}'. Available: {list_layouts(prs)}")


def add_template_slide(prs, layout_name="Title Only"):
    return prs.slides.add_slide(get_layout(prs, layout_name))


TAG_SEPARATOR = " | "


def _split_tag(text):
    """'Tag | Headline' -> ('Tag', 'Headline'); no separator -> (None, text)."""
    text = str(text)
    if "|" not in text:
        return None, text
    tag, head = text.split("|", 1)
    return tag.strip(), head.strip()


def set_core_title(slide, text, tag=None):
    """Restore the template's exact title frame and default typography.

    Standard headlines must match legacy Implement slides. A freeform title
    belongs in its own text box on Blank, not in a moved title placeholder.

    A 'Tag | Headline' title (or tag=...) is written as one paragraph with the
    tag in bold and the separator and headline regular.
    """
    title = slide.shapes.title
    if title is None:
        raise ValueError("Core title needs a slide whose layout has a title placeholder")
    if tag is None:
        tag, text = _split_tag(text)
    title.left, title.top = px(TITLE_FRAME["left"]), px(TITLE_FRAME["top"])
    title.width, title.height = px(TITLE_FRAME["width"]), px(TITLE_FRAME["height"])
    tf = title.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.TOP
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.text = ""
    para = tf.paragraphs[0]
    para.alignment = PP_ALIGN.LEFT
    para.line_spacing = TITLE_LINE_SPACING
    parts = [(str(tag), True), (TAG_SEPARATOR + str(text), False)] if tag else [(str(text), False)]
    for chunk, bold in parts:
        run = para.add_run()
        run.text = chunk
        run.font.name = "Arial"
        run.font.size = Pt(TITLE_PT)
        run.font.bold = bold
        run.font.italic = False
        run.font.color.rgb = _rgb(INK)
    return title


def add_core_slide(prs, headline, tag=None):
    slide = add_template_slide(prs, "Title Only")
    set_core_title(slide, headline, tag=tag)
    return slide


def add_cover(prs, title, subtitle=None, date=None, variant="A3"):
    """Standard Implement front page from the template's own cover layout.

    variant: "A3" blue-green (default), "A2" ash, "A1" deep red. The cover
    carries the full IMPLEMENT wordmark, so do not add an IM_ mark. Its two
    picture placeholders (top band, right band) are left in place and empty:
    they are invisible in the show and PDF, and in PowerPoint the consultant
    can drop or click a picture straight into one of them.
    """
    slide = add_template_slide(prs, f"Cover {variant}")
    for ph in slide.placeholders:
        idx = ph.placeholder_format.idx
        if idx == 0:
            ph.text_frame.text = str(title)
        elif idx == 1 and subtitle:
            ph.text_frame.text = str(subtitle)
        elif idx == 10 and date:
            ph.text_frame.text = str(date)
        elif idx == 13:
            # the wordmark is the placeholder's picture fill: an empty
            # placeholder would hide it in the show, so give it a space
            ph.text_frame.text = " "
    return slide


def fill_logo_placeholders(slide):
    """Make a layout's own IMPLEMENT/IM logo placeholder render.

    Several layouts (covers, dividers, section images, case slides, thank
    you) carry the logo as a placeholder's picture fill, which disappears if
    the placeholder stays empty. Call this on any template slide that has a
    placeholder named 'Logo'.
    """
    for ph in slide.placeholders:
        lay = ph._base_placeholder
        nm = (lay.name if lay is not None else ph.name).strip().lower()
        if nm == "logo" and not ph.text_frame.text:
            ph.text_frame.text = " "
    return slide


def set_placeholder_text(slide, idx_or_name, text):
    """Fill a placeholder by index or by name (e.g. 'Notes')."""
    for ph in slide.placeholders:
        name = ph.name.strip().lower()
        if ph.placeholder_format.idx == idx_or_name or name == str(idx_or_name).strip().lower():
            ph.text_frame.text = str(text)
            return ph
    have = [(p.placeholder_format.idx, p.name) for p in slide.placeholders]
    raise KeyError(f"No placeholder '{idx_or_name}' on this slide. Have: {have}")


# ------------------------------------------------------------- primitives ---

def _style(tf, size_pt, font, color, bold, italic, align, anchor, insets,
           line_spacing=None, space_after=None):
    tf.word_wrap = True
    tf.vertical_anchor = {"top": MSO_ANCHOR.TOP, "middle": MSO_ANCHOR.MIDDLE,
                          "bottom": MSO_ANCHOR.BOTTOM}[anchor]
    tf.margin_left = px(insets[3])
    tf.margin_right = px(insets[1])
    tf.margin_top = px(insets[0])
    tf.margin_bottom = px(insets[2])
    for para in tf.paragraphs:
        para.alignment = {"left": PP_ALIGN.LEFT, "center": PP_ALIGN.CENTER,
                          "right": PP_ALIGN.RIGHT, "justify": PP_ALIGN.JUSTIFY}[align]
        if line_spacing:
            para.line_spacing = line_spacing
        if space_after is not None:
            para.space_after = Pt(space_after)
        if not para.runs:
            para.add_run().text = ""
        for run in para.runs:
            run.font.name = font
            run.font.size = Pt(size_pt)
            run.font.bold = bold
            run.font.italic = italic
            run.font.color.rgb = _rgb(color)


def add_textbox(slide, left, top, width, height, text="", size_pt=11,
                font="Arial", color=INK, bold=False, italic=False,
                align="left", anchor="top", insets=(0, 0, 0, 0),
                line_spacing=None, space_after=None, name=None):
    """Plain editable text box. insets are (top, right, bottom, left) in px."""
    shape = slide.shapes.add_textbox(px(left), px(top), px(width), px(height))
    if name:
        shape.name = name
    shape.text_frame.text = str(text)
    _style(shape.text_frame, size_pt, font, color, bold, italic, align, anchor,
           insets, line_spacing, space_after)
    return shape


def add_panel(slide, left, top, width, height, fill=COLORS["BLUE_GREEN_30"],
              line=None, line_w=0.75, text=None, size_pt=11, font="Arial",
              color=INK, bold=False, align="left", anchor="top",
              insets=(14, 14, 14, 14), name=None):
    """Square-edged tint block, optionally with text inside it."""
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, px(left), px(top),
                                   px(width), px(height))
    if name:
        shape.name = name
    shape.shadow.inherit = False
    if fill:
        shape.fill.solid()
        shape.fill.fore_color.rgb = _rgb(fill)
    else:
        shape.fill.background()
    if line:
        shape.line.color.rgb = _rgb(line)
        shape.line.width = Pt(line_w)
    else:
        shape.line.fill.background()
    if text is not None:
        shape.text_frame.text = str(text)
        _style(shape.text_frame, size_pt, font, color, bold, False, align,
               anchor, insets)
    else:
        shape.text_frame.text = ""
    return shape


def add_hairline(slide, x1, y1, x2, y2, color=COLORS["GREY"], weight=0.75,
                 dashed=False, name=None):
    from pptx.enum.shapes import MSO_CONNECTOR
    from pptx.enum.dml import MSO_LINE_DASH_STYLE
    conn = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, px(x1), px(y1),
                                      px(x2), px(y2))
    if name:
        conn.name = name
    conn.line.color.rgb = _rgb(color)
    conn.line.width = Pt(weight)
    if dashed:
        conn.line.dash_style = MSO_LINE_DASH_STYLE.DASH
    return conn


def add_display_title(slide, text, left, top, width, height, size_pt=34,
                      color=INK, tag=None, font="Arial", line_spacing=0.93,
                      anchor="top", name="display-title"):
    """Freeform headline for dramatic slides (side title, statement, band).

    Same tag rule as the core title: 'Tag | Headline' (or tag=...) renders
    the tag bold, separator and headline regular.
    """
    if tag is None:
        tag, text = _split_tag(text)
    box = add_textbox(slide, left, top, width, height, "", size_pt=size_pt,
                      font=font, color=color, anchor=anchor,
                      line_spacing=line_spacing, name=name)
    para = box.text_frame.paragraphs[0]
    for r in list(para.runs):
        r._r.getparent().remove(r._r)
    parts = [(str(tag), True), (TAG_SEPARATOR + str(text), False)] if tag else [(str(text), False)]
    for chunk, bold in parts:
        run = para.add_run()
        run.text = chunk
        run.font.name, run.font.size, run.font.bold = font, Pt(size_pt), bold
        run.font.color.rgb = _rgb(color)
    return box


def add_numeral(slide, left, top, width, height, text, size_pt=60, color=INK,
                align="left", anchor="middle", font="Palatino Linotype",
                bold=False, line_spacing=0.8, name=None):
    """Display numeral, letter or short word.

    Default is the Palatino editorial accent (never bold). For tone-in-tone
    type, set color to a near tone of the field it sits on (tint/shade of the
    same colour) and optionally font="Arial", bold=True. Display type carries
    internal leading: check the render and nudge top/left to the real glyph.
    """
    if font.startswith("Palatino") and bold:
        raise ValueError("Palatino is never bold; use font='Arial' for bold display type")
    return add_textbox(slide, left, top, width, height, str(text),
                       size_pt=size_pt, font=font, color=color, bold=bold,
                       align=align, anchor=anchor, line_spacing=line_spacing,
                       name=name)


def add_source_line(slide, text, left=None, top=None, width=880, height=22,
                    color=COLORS["GREY"], size_pt=7):
    left = GUIDES["left"] if left is None else left
    top = GUIDES["footer_top"] if top is None else top
    return add_textbox(slide, left, top, width, height, text, size_pt=size_pt,
                       color=color, anchor="middle", name="source-line")


# ------------------------------------------------------------ icons & mark --
#
# Icons and the IM mark go in as native DrawingML vector shapes, never as
# pictures: they stay crisp at any size, recolor with a normal fill/line
# change in PowerPoint, and render identically in LibreOffice QA.

from lxml import etree
from functools import lru_cache
from pptx.oxml.ns import qn

_SVG_NS = "{http://www.w3.org/2000/svg}"
_PATH_UNITS = 1000            # custGeom path units per SVG user unit
_WHITE = {"FFFFFF", "FFF", "WHITE"}


def icon_names():
    return sorted(p.stem for p in ICON_DIR.glob("*.svg"))


def find_icons(term):
    """Icons whose file name or <title> contains term (case-insensitive)."""
    t = str(term).lower()
    hits = []
    for p in sorted(ICON_DIR.glob("*.svg")):
        title = re.search(r"<title>(.*?)</title>", p.read_text())
        if t in p.stem or (title and t in title.group(1).lower()):
            hits.append(p.stem)
    return hits


@lru_cache(maxsize=None)
def _load_icon(name):
    """Parse a curated icon SVG from assets/icons/."""
    src = ICON_DIR / f"{name}.svg"
    if not src.exists():
        import difflib
        raise FileNotFoundError(
            f"No icon '{name}'. Close: {difflib.get_close_matches(name, icon_names(), 5)}")
    return _parse_svg(src.read_bytes(), name)


def _parse_svg(data, name):
    """Parse curated vector art (absolute M/L/C/Z paths)."""
    root = etree.fromstring(data if isinstance(data, bytes) else data.encode())
    vb = [float(v) for v in root.get("viewBox").replace(",", " ").split()]
    paths = []
    for el in root.iter(_SVG_NS + "path"):
        toks = re.findall(r"[MLCZmlczHVhvSsQqTtAa]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?",
                          el.get("d"))
        cmds, i = [], 0
        while i < len(toks):
            c = toks[i]; i += 1
            if c not in "MLCZ":
                raise ValueError(f"{name} uses '{c}'; curated vectors must use absolute M/L/C/Z only")
            n = {"M": 2, "L": 2, "C": 6, "Z": 0}[c]
            nums = [float(v) for v in toks[i:i + n]]; i += n
            cmds.append((c, [(nums[k] - vb[0], nums[k + 1] - vb[1]) for k in range(0, n, 2)]))
        stroke = el.get("stroke", "none")
        fill = el.get("fill", "none")
        paths.append(dict(
            cmds=cmds,
            fill=None if fill == "none" else fill.lstrip("#").upper(),
            stroke=None if stroke == "none" else stroke.lstrip("#").upper(),
            sw=float(el.get("stroke-width", 1)),
            cap={"round": "rnd", "square": "sq", "butt": "flat"}[el.get("stroke-linecap", "round")],
            join=el.get("stroke-linejoin", "round"),
            dash=el.get("stroke-dasharray") is not None,
        ))
    strokes = [p["sw"] for p in paths if p["stroke"]]
    base = max(set(strokes), key=strokes.count) if strokes else 1.0
    return dict(w=vb[2], h=vb[3], paths=paths, base_sw=base)


def _next_shape_id(slide):
    ids = [int(v) for v in slide.shapes._spTree.xpath(".//p:cNvPr/@id")]
    return max(ids + [1]) + 1


def _insert(slide, el):
    """Re-parse with python-pptx's oxml classes, append, return the shape."""
    from pptx.oxml import parse_xml
    node = parse_xml(etree.tostring(el))
    slide.shapes._spTree.insert_element_before(node, "p:extLst")
    return slide.shapes[-1]


def _sub(parent, tag, **attrs):
    el = etree.SubElement(parent, qn(tag))
    for k, v in attrs.items():
        el.set(k, str(v))
    return el


def _solid(parent, hexc):
    _sub(_sub(parent, "a:solidFill"), "a:srgbClr", val=hexc)


def default_icon_weight(size):
    """Line weight in pt for an icon `size` px wide: ~1 pt at 56 px,
    never thinner than 0.75 pt, never heavier than 2.25 pt."""
    return max(0.75, min(2.25, float(size) / 56.0))


def add_icon(slide, name, left, top, size=42, color=None, weight=None,
             paper=COLORS["WHITE"]):
    """Place a curated thin-line icon as an editable vector group.

    size   = width and height of the square icon box, in px
    color  = ink for every line and dark fill (palette key or hex; default ASH_GREY)
    weight = line weight in pt for the icon's main strokes (default scales
             gently with size; see default_icon_weight)
    paper  = fill used where the drawing has white knock-out areas; pass the
             background colour when the icon sits on a tint or dark field
    """
    icon = _load_icon(name)
    side = max(icon["w"], icon["h"])
    w_pt = default_icon_weight(size) if weight is None else float(weight)
    return _place_vector(slide, icon, f"icon-{name}", left, top,
                         size * icon["w"] / side, size * icon["h"] / side,
                         color, w_pt, paper)


def _place_vector(slide, icon, label, left, top, box_w, box_h, color, w_pt, paper):
    name = label
    ink = COLORS.get(color, color).lstrip("#").upper() if color else COLORS["ASH_GREY"]
    paper_hex = COLORS.get(paper, paper).lstrip("#").upper() if paper else None
    L, T_, W, H = (int(px(v)) for v in (left, top, box_w, box_h))
    pw, ph = int(round(icon["w"] * _PATH_UNITS)), int(round(icon["h"] * _PATH_UNITS))

    nid = _next_shape_id(slide)
    grp = etree.Element(qn("p:grpSp"))
    nv = _sub(grp, "p:nvGrpSpPr")
    _sub(nv, "p:cNvPr", id=nid, name=name)
    _sub(_sub(nv, "p:cNvGrpSpPr"), "a:grpSpLocks", noChangeAspect="1")
    _sub(nv, "p:nvPr")
    xf = _sub(_sub(grp, "p:grpSpPr"), "a:xfrm")
    for tag, (a, b) in (("a:off", (L, T_)), ("a:ext", (W, H)),
                        ("a:chOff", (L, T_)), ("a:chExt", (W, H))):
        _sub(xf, tag, **({"x": a, "y": b} if "Off" in tag or tag == "a:off" else {"cx": a, "cy": b}))

    for k, p in enumerate(icon["paths"]):
        sp = _sub(grp, "p:sp")
        nvs = _sub(sp, "p:nvSpPr")
        _sub(nvs, "p:cNvPr", id=nid + 1 + k, name=f"{name}-{k + 1}")
        _sub(nvs, "p:cNvSpPr"); _sub(nvs, "p:nvPr")
        spPr = _sub(sp, "p:spPr")
        x2 = _sub(spPr, "a:xfrm")
        _sub(x2, "a:off", x=L, y=T_); _sub(x2, "a:ext", cx=W, cy=H)
        cg = _sub(spPr, "a:custGeom")
        for t in ("a:avLst", "a:gdLst", "a:ahLst", "a:cxnLst"):
            _sub(cg, t)
        _sub(cg, "a:rect", l="l", t="t", r="r", b="b")
        path = _sub(_sub(cg, "a:pathLst"), "a:path", w=pw, h=ph)
        if not p["fill"]:
            path.set("fill", "none")
        for code, pts in p["cmds"]:
            tag = {"M": "a:moveTo", "L": "a:lnTo", "C": "a:cubicBezTo", "Z": "a:close"}[code]
            seg = _sub(path, tag)
            for x, y in pts:
                _sub(seg, "a:pt", x=int(round(x * _PATH_UNITS)), y=int(round(y * _PATH_UNITS)))
        # fill: white knock-outs take the paper colour, everything else the ink
        if p["fill"]:
            if p["fill"] in _WHITE:
                _solid(spPr, paper_hex) if paper_hex else _sub(spPr, "a:noFill")
            else:
                _solid(spPr, ink)
        else:
            _sub(spPr, "a:noFill")
        if p["stroke"]:
            ln = _sub(spPr, "a:ln", w=int(Pt(w_pt * p["sw"] / icon["base_sw"])), cap=p["cap"])
            _solid(ln, paper_hex or ink) if p["stroke"] in _WHITE else _solid(ln, ink)
            _sub(ln, "a:prstDash", val="dash" if p["dash"] else "solid")
            _sub(ln, {"round": "a:round", "bevel": "a:bevel"}.get(p["join"], "a:miter"))
        else:
            _sub(_sub(spPr, "a:ln"), "a:noFill")

    return _insert(slide, grp)


# ---------------------------------------------------------------- personas --
#
# 45 line-drawn people from Implement's "Personas with personality" library,
# stored together in assets/personas.json and placed exactly like icons.

@lru_cache(maxsize=None)
def _personas():
    import json
    return json.loads(PERSONA_FILE.read_text())


def persona_names():
    return sorted(_personas())


def find_personas(term):
    """Personas whose name or keywords contain term (case-insensitive)."""
    t = str(term).lower()
    return [n for n, v in sorted(_personas().items()) if t in n or t in v["keywords"].lower()]


@lru_cache(maxsize=None)
def _load_persona(name):
    data = _personas()
    if name not in data:
        import difflib
        raise KeyError(f"No persona '{name}'. Close: {difflib.get_close_matches(name, list(data), 5)}")
    return _parse_svg(data[name]["svg"], name)


def default_persona_weight(height):
    """Line weight in pt for a persona `height` px tall: 0.75-1.25 pt."""
    return max(0.75, min(1.25, float(height) / 400.0))


def add_persona(slide, name, left, top, height=260, color=None, weight=None,
                paper=COLORS["WHITE"]):
    """Place a persona (a standing figure) as an editable vector group.

    height = figure height in px; width follows the drawing's own proportions
    color, weight, paper as for add_icon. Returns the group; read its .width
    (EMU) if you need to align text under it.
    """
    art = _load_persona(name)
    w_pt = default_persona_weight(height) if weight is None else float(weight)
    return _place_vector(slide, art, f"persona-{name}", left, top,
                         height * art["w"] / art["h"], height, color, w_pt, paper)


def _master_mark(slide):
    """The IM mark freeform from the template master (rotated landscape path)."""
    master = slide.slide_layout.slide_master
    for sp in master.shapes._spTree.iter(qn("p:sp")):
        cnv = sp.find(".//" + qn("p:cNvPr"))
        if cnv is not None and cnv.get("name") == "Logo" and sp.find(".//" + qn("a:custGeom")) is not None:
            return sp
    raise LookupError("Template master has no 'Logo' freeform")


def add_im_mark(slide, variant="black", left=None, top=None, height=None):
    """Place the official IM mark as the master's own vector freeform.

    Only needed when the inherited master mark is invisible (dark or full-bleed
    slide: variant='white') or deliberately covered. Defaults to the master's
    exact position and size. left/top/height describe the visible upright mark
    in px; the aspect ratio is locked, so there is no width argument.
    """
    import copy
    variant = str(variant).strip().lower()
    if variant not in ("black", "white"):
        raise ValueError(f"IM mark variant must be 'black' or 'white', got: {variant}")
    sp = copy.deepcopy(_master_mark(slide))
    # drop master-only bits: tags relationship, placement locks
    for el in sp.iter(qn("p:custDataLst")):
        el.getparent().remove(el)
    locks = sp.find(".//" + qn("a:spLocks"))
    if locks is not None:
        for k in list(locks.attrib):
            if k != "noChangeAspect":
                del locks.attrib[k]
    cnv = sp.find(".//" + qn("p:cNvPr"))
    cnv.set("id", str(_next_shape_id(slide)))
    cnv.set("name", f"im-mark-{variant}")
    for ext in cnv.findall(qn("a:extLst")):
        cnv.remove(ext)
    # recolor
    spPr = sp.find(qn("p:spPr"))
    fill = spPr.find(qn("a:solidFill"))
    for ch in list(fill):
        fill.remove(ch)
    _sub(fill, "a:srgbClr", val=COLORS["WHITE"] if variant == "white" else COLORS["IM_BLACK"])
    for t in sp.iter(qn("a:endParaRPr")):
        for ch in list(t):
            t.remove(ch)
    # geometry: the freeform is landscape and rotated 90 deg, so its visible
    # (upright) frame is ext.cy wide and ext.cx tall, centred on the same point
    xfrm = spPr.find(qn("a:xfrm"))
    off, ext = xfrm.find(qn("a:off")), xfrm.find(qn("a:ext"))
    cx, cy = int(ext.get("cx")), int(ext.get("cy"))
    if height is not None or left is not None or top is not None:
        vis_h = px(IM_MARK_FRAME["height"] if height is None else height)
        scale = vis_h / cx
        ncx, ncy = int(round(cx * scale)), int(round(cy * scale))
        right = IM_MARK_FRAME["left"] + IM_MARK_FRAME["width"]
        vis_l = px(left) if left is not None else px(right) - ncy
        vis_t = px(IM_MARK_FRAME["top"] if top is None else top)
        ctr_x, ctr_y = vis_l + ncy / 2, vis_t + ncx / 2
        off.set("x", str(int(round(ctr_x - ncx / 2))))
        off.set("y", str(int(round(ctr_y - ncy / 2))))
        ext.set("cx", str(ncx)); ext.set("cy", str(ncy))
    return _insert(slide, sp)


def full_bleed(slide, fill=COLORS["BLUE_GREEN"]):
    """Cover the whole canvas with one flat field, sent behind everything."""
    shape = add_panel(slide, 0, 0, CANVAS["width"], CANVAS["height"], fill=fill,
                      name="full-bleed")
    slide.shapes._spTree.remove(shape._element)
    slide.shapes._spTree.insert(2, shape._element)
    return shape
