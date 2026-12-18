#!/usr/bin/env python3
"""Generate Bridge's printable kits from their complete Markdown sources.

Requires Python 3 and reportlab (pip install reportlab).
Run from any directory: python scripts/generate-downloads.py

PDF metadata records the exact source SHA-256. After editing a Markdown kit,
regenerate its PDF and inspect the rendered pages before publishing. The parser
intentionally supports only the small Markdown subset used by these kits;
an unsupported construct raises an error instead of silently dropping content.
"""

from __future__ import annotations

import hashlib
import html
from pathlib import Path
import re

from reportlab.graphics.barcode import qrencoder
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


ROOT = Path(__file__).resolve().parents[1]
DOWNLOADS = ROOT / "public" / "downloads"
KITS = (
    ("bridge-facilitator-kit", "COMMUNITY FIELD GUIDE", "Facilitator kit"),
    ("bridge-privacy-checklist", "WORKSHOP HANDOUT", "Privacy checklist"),
    ("bridge-pilot-host", "BOOK SWAP    /    HOST ONLY", "Book swap v1 - host", "2026-12-18"),
    ("bridge-pilot-task", "BOOK SWAP    /    LEARNER", "Book swap v1 - learner", "2026-12-18"),
)
INK = colors.HexColor("#193d32")
TEXT = colors.HexColor("#344c43")
MUTED = colors.HexColor("#5b6a62")
MINT = colors.HexColor("#e5ede2")
LINE = colors.HexColor("#d8dfd5")
PAGE_WIDTH, PAGE_HEIGHT = A4
MARGIN = 51
WIDTH = PAGE_WIDTH - 2 * MARGIN

# Core PDF fonts keep output portable without downloading assets. When the
# common local TrueType fonts are available, embed them for consistent glyphs.
FONT_FILES = {
    "BridgeSans": "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "BridgeSansBold": "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "BridgeSerif": "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf",
    "BridgeMono": "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",
}


def register_fonts() -> tuple[str, str, str, str]:
    if all(Path(path).is_file() for path in FONT_FILES.values()):
        for name, path in FONT_FILES.items():
            pdfmetrics.registerFont(TTFont(name, path))
        pdfmetrics.registerFontFamily(
            "BridgeSans", normal="BridgeSans", bold="BridgeSansBold",
            italic="BridgeSans", boldItalic="BridgeSansBold",
        )
        return "BridgeSans", "BridgeSansBold", "BridgeSerif", "BridgeMono"
    return "Helvetica", "Helvetica-Bold", "Times-Roman", "Courier"


SANS, BOLD, SERIF, MONO = register_fonts()
STYLES = getSampleStyleSheet()
STYLES.add(ParagraphStyle(
    name="KitBody", fontName=SANS, fontSize=10.1, leading=15.0,
    textColor=TEXT, spaceAfter=8, alignment=TA_LEFT,
))
STYLES.add(ParagraphStyle(
    name="KitTitle", fontName=SERIF, fontSize=30, leading=36,
    textColor=INK, spaceBefore=6, spaceAfter=17, keepWithNext=True,
))
STYLES.add(ParagraphStyle(
    name="KitHeading", fontName=BOLD, fontSize=13.2, leading=18,
    textColor=INK, spaceBefore=15, spaceAfter=8, keepWithNext=True,
))
STYLES.add(ParagraphStyle(
    name="KitSubheading", parent=STYLES["KitHeading"],
    fontSize=11.2, leading=16, spaceBefore=12,
))
STYLES.add(ParagraphStyle(
    name="KitMeta", fontName=SANS, fontSize=8.3, leading=12.5,
    textColor=MUTED, spaceAfter=11,
))
STYLES.add(ParagraphStyle(
    name="KitBullet", parent=STYLES["KitBody"], leftIndent=15,
    firstLineIndent=-13, spaceAfter=3,
))
STYLES.add(ParagraphStyle(
    name="KitCheck", parent=STYLES["KitBody"], leftIndent=21,
    firstLineIndent=-20, spaceAfter=9,
))
STYLES.add(ParagraphStyle(
    name="KitTable", parent=STYLES["KitBody"], fontSize=9.4,
    leading=13.8, spaceAfter=0,
))
STYLES.add(ParagraphStyle(
    name="KitTableHeader", parent=STYLES["KitTable"],
    fontName=BOLD, textColor=INK,
))
STYLES.add(ParagraphStyle(
    name="KitCode", fontName=MONO, fontSize=8.5, leading=12.5,
    textColor=INK, leftIndent=0, rightIndent=0,
))
STYLES.add(ParagraphStyle(
    name="KitQuote", parent=STYLES["KitBody"],
    leftIndent=11, rightIndent=11, spaceBefore=6, spaceAfter=9,
))


def plain(text: str) -> str:
    """Use portable punctuation while preserving all source wording."""
    return text.translate(str.maketrans({
        "\u2010": "-", "\u2011": "-", "\u2012": "-", "\u2013": "-",
        "\u2014": " - ", "\u2212": "-", "\u2018": "'", "\u2019": "'",
        "\u201c": '"', "\u201d": '"', "\u00a0": " ",
    }))


def inline(text: str) -> str:
    escaped = html.escape(plain(text))
    escaped = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", escaped)
    escaped = re.sub(r"`([^`]+)`", rf'<font name="{MONO}">\1</font>', escaped)
    # URLs are legible in print and remain clickable in the PDF.
    escaped = re.sub(
        r"(https?://[^\s<]+)",
        lambda match: f'<link href="{match.group(1)}" color="#174d3d">{match.group(1)}</link>',
        escaped,
    )
    return escaped


def learner_qr(url: str):
    """Share the learner task without embedding the answer or calling a QR service."""
    qr = qrencoder.QRCode(4, qrencoder.QRErrorCorrectLevel.M)
    qr.addData(url)
    qr.make()
    count = qr.getModuleCount()
    size = count + 8  # Quiet zone of four modules on each side.
    dots = [(x + 4, y + 4) for y in range(count) for x in range(count) if qr.isDark(y, x)]
    path = "".join(f"M{x} {y}h1v1h-1z" for x, y in dots)
    (DOWNLOADS / "bridge-pilot-qr.svg").write_text(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {size} {size}" shape-rendering="crispEdges">'
        f'<rect fill="white" width="{size}" height="{size}"/><path fill="#193d32" d="{path}"/></svg>\n',
        encoding="utf-8",
    )

    def draw(canvas):
        canvas.saveState()
        canvas.translate(PAGE_WIDTH - MARGIN - size * 2, PAGE_HEIGHT - 54)
        canvas.setFillColor(INK)
        for x, y in dots:
            canvas.rect(2 * x, -2 * (y + 1), 2, 2, stroke=0, fill=1)
        canvas.restoreState()

    return draw


def markdown_flowables(source: str, *, host=False, learner=False) -> list:
    """Render headings, paragraphs, lists, fenced code, and simple tables."""
    lines = source.splitlines()
    story: list = []
    index = 0
    saw_title = False
    heading = STYLES["KitHeading"]
    body = STYLES["KitBody"]
    if host:
        heading = ParagraphStyle("HostHeading", parent=heading, spaceBefore=8, spaceAfter=4)
        body = ParagraphStyle("HostBody", parent=body, fontSize=9.8, leading=13.9, spaceAfter=6)
    if learner:
        body = ParagraphStyle("TaskBody", parent=body, fontSize=11, leading=16)
    while index < len(lines):
        line = lines[index].strip()
        if not line:
            index += 1
            continue
        if line.startswith("```"):
            code: list[str] = []
            index += 1
            while index < len(lines) and not lines[index].strip().startswith("```"):
                code.append(plain(lines[index]))
                index += 1
            if index == len(lines):
                raise ValueError("Unclosed Markdown code fence")
            block = Preformatted("\n".join(code), STYLES["KitCode"], maxLineLength=78)
            table = Table([[block]], colWidths=[WIDTH])
            table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), MINT),
                ("BOX", (0, 0), (-1, -1), 0.6, LINE),
                ("LEFTPADDING", (0, 0), (-1, -1), 13),
                ("RIGHTPADDING", (0, 0), (-1, -1), 13),
                ("TOPPADDING", (0, 0), (-1, -1), 12),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
            ]))
            story.extend([table, Spacer(1, 10)])
            index += 1
            continue
        if line.startswith("|"):
            rows: list[list[str]] = []
            while index < len(lines) and lines[index].strip().startswith("|"):
                cells = [cell.strip() for cell in lines[index].strip().strip("|").split("|")]
                if not all(re.fullmatch(r":?-+:?", cell) for cell in cells):
                    rows.append(cells)
                index += 1
            if not rows or any(len(row) != len(rows[0]) for row in rows):
                raise ValueError("Malformed Markdown table")
            widths = [75, WIDTH - 75] if len(rows[0]) == 2 else [WIDTH / len(rows[0])] * len(rows[0])
            cells = [
                [Paragraph(inline(cell), STYLES["KitTableHeader" if row_number == 0 else "KitTable"])
                 for cell in row]
                for row_number, row in enumerate(rows)
            ]
            table = Table(cells, colWidths=widths, repeatRows=1, hAlign="LEFT")
            table.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), MINT),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#faf9f5")]),
                ("LINEBELOW", (0, 0), (-1, 0), 0.7, LINE),
                ("LINEBELOW", (0, 1), (-1, -1), 0.4, LINE),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 10),
                ("RIGHTPADDING", (0, 0), (-1, -1), 10),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ]))
            story.extend([table, Spacer(1, 10)])
            continue
        if line.startswith("# "):
            if saw_title:
                raise ValueError("Only one document title is supported")
            story.append(Paragraph(inline(line[2:]), STYLES["KitTitle"]))
            saw_title = True
            index += 1
            continue
        if line.startswith("## "):
            story.append(Paragraph(inline(line[3:]), heading))
            index += 1
            continue
        if line.startswith("### "):
            story.append(Paragraph(inline(line[4:]), STYLES["KitSubheading"]))
            index += 1
            continue
        if line.startswith("- [ ] "):
            story.append(Paragraph('<font name="Courier">[ ]</font>  ' + inline(line[6:]), STYLES["KitCheck"]))
            index += 1
            continue
        if line.startswith("- "):
            story.append(Paragraph("&#8226;  " + inline(line[2:]), STYLES["KitBullet"]))
            index += 1
            continue
        number = re.match(r"^(\d+)\. (.+)", line)
        if number:
            story.append(Paragraph(f"{number.group(1)}.  " + inline(number.group(2)), STYLES["KitBullet"]))
            index += 1
            continue
        if line.startswith(("![", "<", ">", "####")):
            raise ValueError(f"Unsupported Markdown construct: {line[:60]}")
        paragraph = [line]
        index += 1
        while index < len(lines) and lines[index].strip():
            next_line = lines[index].strip()
            if re.match(r"^(#|\||```|- |\d+\. )", next_line):
                break
            paragraph.append(next_line)
            index += 1
        text = " ".join(paragraph)
        style = STYLES["KitMeta"] if text.startswith("Version 0.1.0") else body
        if learner and text.startswith(("Book swap on", "Join us for")):
            style = ParagraphStyle(
                "Source", parent=body, borderPadding=6, leftIndent=6, rightIndent=6,
                spaceBefore=5, backColor=MINT if text.startswith("Book") else colors.HexColor("#fff2d8"),
            )
        if learner and re.fullmatch("_+", text):
            story.append(Table([[""]], colWidths=[WIDTH - 12], rowHeights=[24],
                               style=[("LINEBELOW", (0, 0), (0, 0), 0.6, MUTED)]))
        else:
            story.append(Paragraph(inline(text), style))
    return story


def page_decoration(canvas, doc, *, category: str, short_title: str) -> None:
    canvas.saveState()
    canvas.setFillColor(INK)
    canvas.setFont(BOLD, 11)
    canvas.drawString(MARGIN, PAGE_HEIGHT - 35, "Bridge")
    canvas.setFont(SANS, 7.8)
    canvas.setFillColor(MUTED)
    canvas.drawRightString(PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 34, category)
    canvas.setStrokeColor(LINE)
    canvas.setLineWidth(0.6)
    canvas.line(MARGIN, PAGE_HEIGHT - 44, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 44)
    canvas.line(MARGIN, 40, PAGE_WIDTH - MARGIN, 40)
    canvas.setFont(SANS, 7.5)
    canvas.drawString(MARGIN, 26, f"{short_title}  |  Bridge contributors  |  CC BY-SA 4.0")
    canvas.drawRightString(PAGE_WIDTH - MARGIN, 26, str(doc.page))
    canvas.restoreState()


def generate(stem: str, category: str, short_title: str, edition="2026-12-12") -> None:
    source_path = DOWNLOADS / f"{stem}.md"
    source_bytes = source_path.read_bytes()
    source = source_bytes.decode("utf-8")
    digest = hashlib.sha256(source_bytes).hexdigest()
    output = DOWNLOADS / f"{stem}.pdf"
    title = source.splitlines()[0].removeprefix("# ")
    host = stem == "bridge-pilot-host"
    learner = stem == "bridge-pilot-task"
    draw_qr = learner_qr(re.search(r"^Learner page (https://\S+)$", source, re.M)[1]) if host else None
    # Stable metadata makes the exact source edition easy to verify. Generated
    # PDFs remain ordinary committed assets; no Python is needed to build Astro.
    document = SimpleDocTemplate(
        str(output), pagesize=A4, leftMargin=MARGIN, rightMargin=MARGIN,
        topMargin=65, bottomMargin=57, title=title,
        author="Bridge contributors (AI-assisted draft; human review pending)",
        subject=f"Source: {source_path.name}; SHA-256: {digest}; edition: {edition}",
        creator="Bridge scripts/generate-downloads.py",
        pageCompression=1, invariant=1,
    )

    def decorate(canvas, doc):
        page_decoration(canvas, doc, category=category, short_title=short_title)
        if draw_qr:
            draw_qr(canvas)

    document.build(markdown_flowables(source, host=host, learner=learner),
                   onFirstPage=decorate, onLaterPages=decorate)
    if (host or learner) and document.page != 1:
        raise ValueError(f"{stem} must fit on a single sheet")
    print(f"Generated {output.relative_to(ROOT)} from {source_path.name}; source SHA-256 {digest}")


def main() -> None:
    for kit in KITS:
        generate(*kit)


if __name__ == "__main__":
    main()
