#!/usr/bin/env python3
"""Generate the EduPath AI college project report PDF.

The report is composed with matplotlib so it stays reproducible without a browser
or a word processor. Screenshots are captured separately by
`scripts/capture-screenshots.mjs`; brand figures and diagrams are generated here.
"""

from __future__ import annotations

import datetime as dt
import os
import subprocess
import textwrap
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.backends.backend_pdf import PdfPages
from matplotlib.font_manager import FontProperties
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch, Rectangle
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
ASSETS = DOCS / "report" / "assets"
SHOTS = DOCS / "screenshots"
PDF_PATH = DOCS / "EduPath-AI-Project-Report.pdf"

ASSETS.mkdir(parents=True, exist_ok=True)
SHOTS.mkdir(parents=True, exist_ok=True)

PAGE_W, PAGE_H = 8.27, 11.69  # A4 inches
CREAM = "#f7f5ef"
PAPER = "#efece2"
INK = "#22291f"
MUTED = "#5f6a5b"
GREEN = "#1f3a2e"
MOSS = "#2f6b4f"
GOLD = "#b58a3f"
LINE = "#d9ded2"
WHITE = "#ffffff"
ROSE = "#a84a43"
VIOLET = "#66518c"

AUTHOR = os.environ.get("REPORT_AUTHOR", "Tauseef Khan")
YEAR = str(dt.date.today().year)


def wrap(text: str, width: int = 96) -> str:
    return textwrap.fill(text, width=width, break_long_words=False, break_on_hyphens=False)


def new_page(pdf: PdfPages, page_no: int, title: str | None = None, kicker: str | None = None):
    fig = plt.figure(figsize=(PAGE_W, PAGE_H))
    fig.patch.set_facecolor(CREAM)
    ax = fig.add_axes([0, 0, 1, 1])
    ax.set_xlim(0, 1)
    ax.set_ylim(0, 1)
    ax.axis("off")
    ax.add_patch(Rectangle((0, 0), 1, 1, facecolor=CREAM, edgecolor="none", zorder=-10))
    # Editorial margins: a thin rule, page number, quiet footer.
    ax.plot([0.075, 0.925], [0.945, 0.945], color=GREEN, lw=1.4, zorder=2)
    ax.plot([0.075, 0.24], [0.945, 0.945], color=GOLD, lw=3.2, zorder=3)
    ax.text(0.075, 0.962, "EDUPATH AI  /  COLLEGE PROJECT REPORT", fontsize=7.6,
            color=MUTED, ha="left", va="bottom", family="DejaVu Sans")
    ax.text(0.925, 0.962, f"{YEAR}", fontsize=7.6, color=MUTED, ha="right", va="bottom",
            family="DejaVu Sans")
    if kicker:
        ax.text(0.075, 0.895, kicker.upper(), fontsize=8, color=GOLD, ha="left", va="top",
                family="DejaVu Sans", fontweight="bold")
    if title:
        # Keep long titles inside the right-hand editorial margin.
        title_size = 25 if len(title) <= 34 else 23 if len(title) <= 38 else 20
        ax.text(0.075, 0.858 if kicker else 0.883, title, fontsize=title_size, color=GREEN,
                ha="left", va="top", family="DejaVu Serif", fontweight="bold")
    ax.text(0.075, 0.065, "EduPath AI · adaptive learning agent", fontsize=7.4, color=MUTED,
            ha="left", va="center", family="DejaVu Sans")
    ax.text(0.925, 0.065, f"{page_no:02d}", fontsize=8.2, color=GREEN, ha="right",
            va="center", family="DejaVu Sans", fontweight="bold")
    ax.plot([0.075, 0.925], [0.088, 0.088], color=LINE, lw=0.7)
    return fig, ax


def paragraph(ax, x: float, y: float, text: str, width: int = 96, size: float = 9.7,
              color: str = INK, leading: float = 1.55, weight: str = "normal"):
    body = wrap(text, width)
    ax.text(x, y, body, transform=ax.transAxes, ha="left", va="top", fontsize=size,
            color=color, linespacing=leading, family="DejaVu Sans", fontweight=weight)
    line_h = size * leading / (PAGE_H * 72)
    return y - line_h * (body.count("\n") + 1)


def bullets(ax, x: float, y: float, items: list[str], width: int = 88, size: float = 9.6,
            color: str = INK, leading: float = 1.5, gap: float = 0.012):
    for item in items:
        ax.text(x, y, "•", transform=ax.transAxes, ha="left", va="top", fontsize=size + 1,
                color=GOLD, family="DejaVu Sans", fontweight="bold")
        y = paragraph(ax, x + 0.022, y, item, width=width, size=size, color=color,
                      leading=leading)
        y -= gap
    return y


def heading(ax, x: float, y: float, text: str, size: float = 12.2, color: str = GREEN):
    ax.text(x, y, text, transform=ax.transAxes, ha="left", va="top", fontsize=size,
            color=color, family="DejaVu Serif", fontweight="bold")
    ax.plot([x, x + 0.09], [y - 0.021, y - 0.021], color=GOLD, lw=1.8,
            transform=ax.transAxes)
    return y - 0.04


def add_image(fig, path: Path, x: float, y: float, width: float, max_h: float | None = None,
              border: bool = True) -> float:
    if not path.is_file():
        return y
    img = Image.open(path)
    iw, ih = img.size
    h = width * (PAGE_W / PAGE_H) * (ih / iw)
    if max_h and h > max_h:
        h = max_h
        width = h * (PAGE_H / PAGE_W) * (iw / ih)
    ax = fig.add_axes([x, y, width, h])
    ax.imshow(img, interpolation="lanczos")
    ax.axis("off")
    if border:
        fig.patches.append(Rectangle((x, y), width, h, transform=fig.transFigure,
                                     facecolor="none", edgecolor=LINE, lw=0.8, zorder=20))
    return y + h


def caption(ax, x: float, y: float, text: str, width: int = 88):
    return paragraph(ax, x, y, text, width=width, size=7.8, color=MUTED, leading=1.35)


def table(ax, x: float, y: float, widths: list[float], rows: list[list[str]],
          header: list[str], size: float = 8.4, row_h: float = 0.032,
          total_width: float = 0.85):
    total = sum(widths)
    widths = [w / total * total_width for w in widths]
    # header
    ax.add_patch(Rectangle((x, y - row_h), sum(widths), row_h, transform=ax.transAxes,
                           facecolor=GREEN, edgecolor="none", zorder=1))
    cx = x
    for w, h in zip(widths, header):
        ax.text(cx + 0.008, y - row_h / 2, h, transform=ax.transAxes, va="center",
                ha="left", fontsize=size - 0.4, color=WHITE, fontweight="bold",
                family="DejaVu Sans")
        cx += w
    y -= row_h
    for i, row in enumerate(rows):
        fill = PAPER if i % 2 else WHITE
        ax.add_patch(Rectangle((x, y - row_h), sum(widths), row_h, transform=ax.transAxes,
                               facecolor=fill, edgecolor="none", zorder=1))
        cx = x
        for w, cell in zip(widths, row):
            ax.text(cx + 0.008, y - row_h / 2, wrap(str(cell), max(8, int(w * 145))),
                    transform=ax.transAxes, va="center", ha="left", fontsize=size,
                    color=INK, family="DejaVu Sans", linespacing=1.15)
            cx += w
        y -= row_h
    ax.add_patch(Rectangle((x, y), sum(widths), row_h * (len(rows) + 1),
                           transform=ax.transAxes, facecolor="none", edgecolor=LINE, lw=0.7,
                           zorder=2))
    return y


def convert_svg(src: Path, dst: Path, width: int = 1600) -> None:
    if src.is_file() and not dst.exists():
        try:
            subprocess.run(["rsvg-convert", "-w", str(width), str(src), "-o", str(dst)],
                           check=True)
        except Exception:
            pass


def box(ax, x, y, w, h, label, sub=None, face=WHITE, edge=LINE, text=INK,
        size=10.2, bold=True):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.015,rounding_size=0.02",
                                facecolor=face, edgecolor=edge, linewidth=1.1, zorder=3))
    ax.text(x + w / 2, y + h / 2 + (0.025 if sub else 0), label, ha="center", va="center",
            fontsize=size, color=text, fontweight="bold" if bold else "normal",
            family="DejaVu Sans", zorder=4)
    if sub:
        ax.text(x + w / 2, y + h / 2 - 0.032, sub, ha="center", va="center",
                fontsize=size - 2.0, color=MUTED, family="DejaVu Sans", zorder=4)


def arrow(ax, x1, y1, x2, y2, color=MOSS, lw=1.6, style="-|>", rad=0.0):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle=style, mutation_scale=13,
                                 color=color, linewidth=lw, connectionstyle=f"arc3,rad={rad}",
                                 zorder=2))


def make_assets() -> dict[str, Path]:
    """Create diagrams and derive PNGs from the project's brand SVGs."""
    out: dict[str, Path] = {}
    convert_svg(ROOT / "public/brand/edupath-mark.svg", ASSETS / "edupath-mark.png", 900)
    convert_svg(ROOT / "public/brand/edupath-wordmark.svg", ASSETS / "edupath-wordmark.png", 1800)
    convert_svg(ROOT / "public/brand/edupath-mark-tile.svg", ASSETS / "edupath-mark-tile.png", 900)
    for name in ["edupath-mark", "edupath-wordmark", "edupath-mark-tile"]:
        p = ASSETS / f"{name}.png"
        if p.is_file():
            out[name] = p

    # ---------- architecture ----------
    fig = plt.figure(figsize=(9.2, 6.3), facecolor=CREAM)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.axis("off")
    ax.text(0.04, 0.95, "Figure 1. System architecture", fontsize=14, color=GREEN,
            family="DejaVu Serif", fontweight="bold", va="top")
    ax.text(0.04, 0.90, "The Next.js product stays complete on its own; PHP is an optional server-side extension.",
            fontsize=9, color=MUTED, family="DejaVu Sans", va="top")

    box(ax, 0.05, 0.66, 0.27, 0.16, "Learner browser", "Next.js 16 · React 19", face="#eef4ed")
    box(ax, 0.39, 0.66, 0.23, 0.16, "App Router", "pages + UI kit", face=WHITE)
    box(ax, 0.69, 0.66, 0.27, 0.16, "Deterministic agents", "profile · gaps · plan · eval", face="#f5f1e8")
    box(ax, 0.39, 0.44, 0.23, 0.14, "JourneyProvider", "localStorage state", face=WHITE)
    box(ax, 0.69, 0.44, 0.27, 0.14, "Ask EduPath", "grounded answers", face="#f2eef7")
    box(ax, 0.05, 0.19, 0.27, 0.16, "Vercel", "production hosting", face="#f1f4f0")
    box(ax, 0.39, 0.19, 0.23, 0.16, "Optional PHP sidecar", "PHP 8 + SQLite", face="#fbf3e4")
    box(ax, 0.69, 0.17, 0.27, 0.20, "Report · Feedback · Catalog", "report · feedback · resources", face=WHITE)

    arrow(ax, 0.32, 0.74, 0.39, 0.74)
    arrow(ax, 0.505, 0.66, 0.505, 0.58)
    arrow(ax, 0.62, 0.74, 0.69, 0.74)
    arrow(ax, 0.825, 0.66, 0.825, 0.58)
    arrow(ax, 0.69, 0.51, 0.62, 0.51)
    arrow(ax, 0.505, 0.44, 0.505, 0.35, color=GOLD, lw=1.4)
    arrow(ax, 0.62, 0.27, 0.69, 0.27, color=GOLD, lw=1.4)
    ax.text(0.515, 0.395, "optional HTTPS", fontsize=7.4, color=GOLD, family="DejaVu Sans")
    ax.text(0.06, 0.13, "Vercel serves the static product. The PHP sidecar is hosted separately and degrades gracefully.",
            fontsize=7.8, color=MUTED, family="DejaVu Sans")
    fig.savefig(ASSETS / "fig-architecture.png", dpi=220, facecolor=CREAM)
    plt.close(fig)
    out["architecture"] = ASSETS / "fig-architecture.png"

    # ---------- agent loop ----------
    fig = plt.figure(figsize=(9.2, 4.8), facecolor=CREAM)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.axis("off")
    ax.text(0.04, 0.92, "Figure 2. The agentic loop", fontsize=14, color=GREEN,
            family="DejaVu Serif", fontweight="bold", va="top")
    steps = [
        ("1  Observe", "profile + evidence"),
        ("2  Reason", "skill gaps"),
        ("3  Act", "resources + plan"),
        ("4  Evaluate", "score concepts"),
        ("5  Adapt", "propose replan"),
        ("6  Explain", "reason + evidence"),
    ]
    xs = [0.06, 0.36, 0.66, 0.66, 0.36, 0.06]
    ys = [0.43, 0.43, 0.43, 0.12, 0.12, 0.12]
    colors = ["#eef4ed", "#f3f6ee", "#f5f1e8", "#fbefed", "#f2eef7", "#eef1f5"]
    for i, ((title, sub), x, y) in enumerate(zip(steps, xs, ys)):
        box(ax, x, y, 0.25, 0.16, title, sub, face=colors[i], size=11)
        if i < 5:
            nx, ny = xs[i + 1], ys[i + 1]
            if i == 2:
                arrow(ax, x + 0.125, y, nx + 0.125, ny + 0.16, rad=0.0)
            elif i == 3:
                arrow(ax, x, y + 0.08, nx + 0.25, ny + 0.08, rad=0.0)
            else:
                arrow(ax, x + 0.125, y + 0.08, nx + 0.125, ny + 0.08)
    ax.text(0.06, 0.035, "Explain closes the loop: the next profile update is informed by the last evidence.",
            fontsize=8.4, color=MUTED, family="DejaVu Sans")
    fig.savefig(ASSETS / "fig-agent-loop.png", dpi=220, facecolor=CREAM)
    plt.close(fig)
    out["agent-loop"] = ASSETS / "fig-agent-loop.png"

    # ---------- adaptive scenario ----------
    fig = plt.figure(figsize=(9.2, 5.6), facecolor=CREAM)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.axis("off")
    ax.text(0.04, 0.94, "Figure 3. The centrepiece: evidence changes the path", fontsize=14,
            color=GREEN, family="DejaVu Serif", fontweight="bold", va="top")
    ax.text(0.04, 0.885, "Alex scores 48% on the Statistics Checkpoint. Weakness in probability and distributions is detected.",
            fontsize=8.8, color=MUTED, family="DejaVu Sans", va="top")
    ax.text(0.05, 0.79, "BEFORE", fontsize=9, color=MUTED, fontweight="bold")
    ax.text(0.55, 0.79, "AFTER (proposed)", fontsize=9, color=GOLD, fontweight="bold")
    before = ["Statistics", "Machine Learning", "Model Evaluation", "Project"]
    after = [("Statistics", False), ("Probability reinforcement", True),
             ("Distributions", True), ("Statistics re-check", True), ("Machine Learning", False)]
    for i, label in enumerate(before):
        box(ax, 0.05, 0.64 - i * 0.105, 0.30, 0.075, label, face=WHITE, size=9.2)
        if i < len(before) - 1:
            arrow(ax, 0.20, 0.64 - i * 0.105, 0.20, 0.715 - i * 0.105, color=MUTED, lw=1.0)
    for i, (label, inserted) in enumerate(after):
        box(ax, 0.55, 0.64 - i * 0.09, 0.33, 0.065, label,
            face="#fbf3e4" if inserted else WHITE,
            edge=GOLD if inserted else LINE, size=9.0, text=GOLD if inserted else INK)
    ax.add_patch(FancyBboxPatch((0.42, 0.36), 0.09, 0.22, boxstyle="round,pad=0.012,rounding_size=0.02",
                                facecolor="#fbefed", edgecolor=ROSE, lw=1.2))
    ax.text(0.465, 0.50, "48%", ha="center", fontsize=16, color=ROSE, fontweight="bold")
    ax.text(0.465, 0.445, "weak concepts", ha="center", fontsize=7.4, color=ROSE)
    arrow(ax, 0.35, 0.49, 0.42, 0.49, color=ROSE, lw=1.4)
    arrow(ax, 0.51, 0.49, 0.55, 0.49, color=GOLD, lw=1.4)
    ax.text(0.05, 0.10, "The learner still decides: accept the proposed version, or keep the current plan. Nothing changes silently.",
            fontsize=8.3, color=MUTED, family="DejaVu Sans")
    fig.savefig(ASSETS / "fig-adaptive-scenario.png", dpi=220, facecolor=CREAM)
    plt.close(fig)
    out["adaptive"] = ASSETS / "fig-adaptive-scenario.png"

    # ---------- skill gap chart ----------
    labels = ["Statistics", "Probability", "Machine Learning", "Model Evaluation",
              "Deep Learning", "NumPy", "Pandas", "SQL", "Python"]
    current = [1, 1, 1, 0, 0, 0, 0, 4, 4]
    required = [4, 4, 4, 4, 3, 3, 3, 3, 4]
    fig, ax = plt.subplots(figsize=(9.2, 4.3), facecolor=CREAM)
    fig.subplots_adjust(left=0.27, right=0.96, top=0.84, bottom=0.15)
    y = list(range(len(labels)))
    ax.set_facecolor(CREAM)
    ax.barh(y, required, color="#e8eadf", height=0.62, label="Required")
    ax.barh(y, current, color=MOSS, height=0.62, label="Alex current")
    for spine in ["top", "right", "left"]:
        ax.spines[spine].set_visible(False)
    ax.spines["bottom"].set_color(LINE)
    ax.tick_params(axis="y", length=0, labelsize=9, colors=INK)
    ax.tick_params(axis="x", colors=MUTED, labelsize=8)
    ax.set_yticks(y, labels)
    ax.set_xlim(0, 5)
    ax.set_xlabel("Level (0–5)", color=MUTED, fontsize=8)
    ax.legend(frameon=False, loc="lower right", fontsize=8.4)
    ax.grid(axis="x", color=LINE, linewidth=0.7, alpha=0.8)
    ax.set_axisbelow(True)
    ax.set_title("Figure 4. Alex vs. Machine Learning Engineer requirements", loc="left",
                 color=GREEN, fontsize=13, family="DejaVu Serif", fontweight="bold", pad=14)
    fig.savefig(ASSETS / "fig-skill-gaps.png", dpi=220, facecolor=CREAM)
    plt.close(fig)
    out["skill-gaps"] = ASSETS / "fig-skill-gaps.png"

    # ---------- PHP sidecar ----------
    fig = plt.figure(figsize=(9.2, 5.2), facecolor=CREAM)
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.axis("off")
    ax.text(0.04, 0.94, "Figure 5. Optional PHP sidecar", fontsize=14, color=GREEN,
            family="DejaVu Serif", fontweight="bold", va="top")
    box(ax, 0.04, 0.55, 0.24, 0.22, "Next.js UI", "NEXT_PUBLIC_PHP_API_URL", face="#eef4ed")
    box(ax, 0.37, 0.62, 0.22, 0.15, "report.php", "snapshot + printable HTML", face=WHITE, size=9.4)
    box(ax, 0.37, 0.42, 0.22, 0.15, "feedback.php", "validated inbox", face=WHITE, size=9.4)
    box(ax, 0.37, 0.22, 0.22, 0.15, "resources.php", "catalog API", face=WHITE, size=9.4)
    box(ax, 0.68, 0.33, 0.25, 0.25, "SQLite", "reports · feedback · resources", face="#fbf3e4")
    box(ax, 0.68, 0.67, 0.25, 0.16, "Admin", "/admin/index.php", face="#f2eef7")
    arrow(ax, 0.28, 0.68, 0.37, 0.69)
    arrow(ax, 0.28, 0.59, 0.37, 0.49)
    arrow(ax, 0.28, 0.50, 0.37, 0.29)
    arrow(ax, 0.59, 0.69, 0.68, 0.49, color=GOLD)
    arrow(ax, 0.59, 0.49, 0.68, 0.49, color=GOLD)
    arrow(ax, 0.59, 0.29, 0.68, 0.49, color=GOLD)
    arrow(ax, 0.805, 0.67, 0.805, 0.58, color=VIOLET)
    ax.text(0.04, 0.11, "If the sidecar is offline, the app keeps working with local resources and a browser-only feedback note.",
            fontsize=8.3, color=MUTED, family="DejaVu Sans")
    fig.savefig(ASSETS / "fig-php-sidecar.png", dpi=220, facecolor=CREAM)
    plt.close(fig)
    out["php"] = ASSETS / "fig-php-sidecar.png"

    return out


def screenshot_caption(name: str) -> str:
    base = name.lower()
    mapping = [
        ("landing", "Landing page — the promise and the agent loop"),
        ("onboarding", "Onboarding review — profile, target role, and evidence"),
        ("dashboard", "Dashboard — progress, open gaps, and the next action"),
        ("gap", "Skill gap analysis — current vs. required, with reasoning"),
        ("roadmap", "Roadmap — week-by-week journey with resources"),
        ("result", "Assessment result — score, weak concepts, and evidence"),
        ("assessment", "Statistics Checkpoint — concept-level assessment"),
        ("profile", "Profile — learner evidence, projects, and preferences"),
        ("change", "Adaptive update — before/after path and Accept/Reject control"),
        ("progress", "Progress — printable report and assessment history"),
        ("resource", "Resource library — curated, filterable material"),
        ("feedback", "Feedback — a small PHP-backed inbox"),
        ("ask", "Ask EduPath — grounded answers from live learner state"),
    ]
    for key, label in mapping:
        if key in base:
            return label
    return name.replace("-", " ").replace(".png", "").title()


def main() -> None:
    assets = make_assets()
    logo = assets.get("edupath-mark-tile") or ASSETS / "edupath-mark-tile.png"
    mark = assets.get("edupath-mark") or ASSETS / "edupath-mark.png"
    wordmark = assets.get("edupath-wordmark") or ASSETS / "edupath-wordmark.png"
    og = ROOT / "public/brand/og-image.png"

    shots = sorted(p for p in SHOTS.glob("*.png") if p.stat().st_size > 20_000)
    shots = [p for p in shots if not p.name.startswith(".")]

    with PdfPages(PDF_PATH) as pdf:
        pdf.infodict().update({
            "Title": "EduPath AI — Adaptive Learning Agent (College Project Report)",
            "Author": AUTHOR,
            "Subject": "Agentic AI Hackathon 2026 · adaptive learning · Next.js · PHP",
            "Keywords": "adaptive learning, AI, agentic, Next.js, React, PHP, SQLite, education",
        })

        # 01 — Cover
        fig = plt.figure(figsize=(PAGE_W, PAGE_H)); fig.patch.set_facecolor(CREAM)
        ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1); ax.set_ylim(0, 1); ax.axis("off")
        ax.add_patch(Rectangle((0, 0), 0.028, 1, facecolor=GREEN, edgecolor="none"))
        ax.add_patch(Rectangle((0.028, 0), 0.012, 1, facecolor=GOLD, edgecolor="none"))
        if mark.is_file():
            add_image(fig, mark, 0.11, 0.78, 0.12, max_h=0.11, border=False)
        ax.text(0.075, 0.705, "EDUPATH AI", fontsize=9.2, color=GOLD, family="DejaVu Sans",
                fontweight="bold", va="top")
        ax.text(0.075, 0.665, "Your learning path\nshould adapt to you.", fontsize=31,
                color=GREEN, family="DejaVu Serif", fontweight="bold", va="top",
                linespacing=1.05)
        ax.text(0.075, 0.505, "An evidence-driven, agentic learning platform that changes the journey\nwhen the assessment evidence says it should — and explains why.",
                fontsize=12.2, color=MUTED, family="DejaVu Sans", va="top", linespacing=1.5)
        if og.is_file():
            add_image(fig, og, 0.075, 0.20, 0.78, max_h=0.23, border=True)
        ax.plot([0.075, 0.925], [0.155, 0.155], color=LINE, lw=0.8)
        ax.text(0.075, 0.125, "College project report", fontsize=9.2, color=GREEN,
                fontweight="bold", family="DejaVu Sans", va="top")
        ax.text(0.075, 0.100, f"Submitted by {AUTHOR}", fontsize=9.2, color=INK,
                family="DejaVu Sans", va="top")
        ax.text(0.075, 0.075, "Agentic AI Hackathon 2026 · Next.js 16 · React 19 · PHP 8 sidecar",
                fontsize=8.2, color=MUTED, family="DejaVu Sans", va="top")
        ax.text(0.925, 0.125, dt.date.today().strftime("%d %B %Y"), fontsize=8.6, color=MUTED,
                ha="right", family="DejaVu Sans", va="top")
        ax.text(0.925, 0.100, "v1.0", fontsize=8.6, color=MUTED, ha="right",
                family="DejaVu Sans", va="top")
        pdf.savefig(fig); plt.close(fig)

        # 02 — Abstract
        fig, ax = new_page(pdf, 2, "Abstract", "Overview")
        y = 0.78
        y = paragraph(ax, 0.075, y, "EduPath AI is an adaptive, agentic learning platform built for the Agentic AI Hackathon 2026. Generic course platforms hand every learner the same fixed plan, ignore what they already know, and rarely explain why a path should change. EduPath treats learning as a continuous evidence loop: observe the learner, reason about the gap to a target role, act by building a roadmap, evaluate real assessment evidence, adapt the plan when the evidence demands it, and explain every change in plain language.",
                       width=100, size=9.6, leading=1.62)
        y -= 0.025
        y = paragraph(ax, 0.075, y, "The application is a working multi-agent system rather than a chat wrapper. A Profile Agent structures the learner profile, a Skill Gap Agent compares current levels against role requirements and prerequisite ordering, Resource and Planning Agents assemble a week-by-week journey, an Evaluation Agent scores concept-level evidence, and an Adaptive Agent proposes a revised roadmap when a checkpoint is weak. The learner always decides whether to accept or reject the proposed change.",
                       width=100, size=9.6, leading=1.62)
        y -= 0.025
        y = paragraph(ax, 0.075, y, "The centrepiece is a Statistics Checkpoint that scores 48%. The Evaluation Agent flags probability and probability distributions as weak, the Adaptive Agent inserts reinforcement before Machine Learning, and the UI shows a before/after diff with the reason and the evidence. The product ships with a deterministic agent engine so the demo works offline, plus an optional PHP 8 sidecar for report snapshots, feedback storage, and a SQLite-backed resource catalog.",
                       width=100, size=9.6, leading=1.62)
        y -= 0.035
        y = heading(ax, 0.075, y, "Keywords")
        y = paragraph(ax, 0.075, y, "adaptive learning · agentic AI · skill gap analysis · evidence-based planning · explainable AI · Next.js · React · PHP · SQLite", width=96, size=9.6, color=MUTED)
        y -= 0.02
        y = heading(ax, 0.075, y, "What the project demonstrates")
        y = bullets(ax, 0.075, y, [
            "A complete Observe → Reason → Act → Evaluate → Adapt → Explain loop, not a static plan generator.",
            "Deterministic, testable agent logic that works without network access or API keys.",
            "A learner-controlled adaptive decision with visible evidence and a reversible proposal.",
            "A hybrid delivery model: Next.js on Vercel, optional PHP + SQLite for server-side persistence.",
        ], width=92)
        pdf.savefig(fig); plt.close(fig)

        # 03 — Contents
        fig, ax = new_page(pdf, 3, "Contents", "Report map")
        interface_pages = max(1, (len(shots) + 1) // 2)
        php_page = 9 + interface_pages
        rows = [
            ("1", "Problem, motivation, and objectives", "4"),
            ("2", "System overview and architecture", "5"),
            ("3", "The agent pipeline and adaptive loop", "6"),
            ("4", "The centrepiece: evidence changes the path", "7"),
            ("5", "Evidence snapshot: Alex vs. the role", "8"),
            ("6", "Interface tour", f"9–{8 + interface_pages}"),
            ("7", "PHP sidecar: reports, feedback, and catalog", str(php_page)),
            ("8", "Implementation and security notes", str(php_page + 1)),
            ("9", "Testing, validation, and results", str(php_page + 2)),
            ("10", "Limitations, future scope, and conclusion", str(php_page + 3)),
            ("A", "Appendix: structure, commands, references", str(php_page + 4)),
            ("B", "Appendix: brand assets and figures", str(php_page + 5)),
        ]
        y = 0.76
        for num, label, page in rows:
            ax.text(0.075, y, num, fontsize=9.4, color=GOLD, family="DejaVu Sans",
                    fontweight="bold", va="top")
            ax.text(0.115, y, label, fontsize=10.0, color=INK, family="DejaVu Sans", va="top")
            ax.plot([0.115, 0.875], [y - 0.012, y - 0.012], color=LINE, lw=0.6)
            ax.text(0.925, y, page, fontsize=9.2, color=MUTED, ha="right",
                    family="DejaVu Sans", va="top")
            y -= 0.05
        y -= 0.02
        y = paragraph(ax, 0.075, y, "Figures include the brand identity, architecture, agent loop, adaptive scenario, skill-gap chart, PHP sidecar, and captured product screens. The PDF is generated from the repository with `npm run report`.", width=94, size=9.2, color=MUTED)
        pdf.savefig(fig); plt.close(fig)

        # 04 — Problem & objectives
        fig, ax = new_page(pdf, 4, "Problem, motivation, and objectives", "01 / Context")
        y = 0.76
        y = heading(ax, 0.075, y, "The problem")
        y = paragraph(ax, 0.075, y, "Course platforms and generic AI assistants usually return the same sequence to everyone. They do not check what a learner already knows, they treat a weak foundation the same as a strong one, and when a learner struggles they often respond with “try again” rather than changing direction. The result is wasted weeks on material the learner already knows, or a prerequisite wall with no explanation.",
                       width=98, size=9.9)
        y -= 0.02
        y = heading(ax, 0.075, y, "The gap EduPath addresses")
        y = bullets(ax, 0.075, y, [
            "Evidence, not assumptions: every current skill carries a declared or inferred evidence type and a confidence value.",
            "Prerequisite-aware planning: the roadmap is ordered from the dependency graph (Statistics → Probability → Machine Learning).",
            "A real adaptation trigger: checkpoint scores are broken down per concept, so weakness changes the path before it derails the learner.",
            "Explainability and control: every change has a reason, stored evidence, a before/after diff, and an Accept/Reject decision.",
        ], width=92)
        y -= 0.02
        y = heading(ax, 0.075, y, "Objectives")
        y = bullets(ax, 0.075, y, [
            "Build a runnable, offline-first adaptive learning demo with no keys and no fake data dependencies.",
            "Model a multi-agent loop with clear responsibilities and a visible activity log.",
            "Make the adaptive decision inspectable: score → weak concepts → proposed change → learner decision.",
            "Add a practical server-side layer for report export, feedback, and content management without breaking the static demo.",
        ], width=92)
        pdf.savefig(fig); plt.close(fig)

        # 05 — Architecture
        fig, ax = new_page(pdf, 5, "System overview and architecture", "02 / Architecture")
        y = 0.76
        y = paragraph(ax, 0.075, y, "EduPath is a Next.js App Router application. The learner journey lives in a React context (`JourneyProvider`) and is persisted to `localStorage`, so the demo is fully client-side and offline. The agent engine is deliberately deterministic: profile normalisation, skill-gap computation, resource selection, planning, evaluation, and adaptive replanning are pure TypeScript modules.",
                       width=98, size=9.6)
        add_image(fig, assets["architecture"], 0.075, 0.20, 0.85, max_h=0.46)
        caption(ax, 0.075, 0.17, "The core product is complete without a backend. The PHP sidecar is an optional extension, not a dependency.")
        pdf.savefig(fig); plt.close(fig)

        # 06 — Agent pipeline
        fig, ax = new_page(pdf, 6, "The agent pipeline and adaptive loop", "03 / Agents")
        y = 0.76
        y = paragraph(ax, 0.075, y, "Each agent has one responsibility. The Orchestrator runs the pipeline and records an event for the activity log. Critical calculations stay deterministic so the demo works offline and nothing is faked.",
                       width=98, size=9.6)
        add_image(fig, assets["agent-loop"], 0.075, 0.44, 0.85, max_h=0.30)
        y = 0.39
        y = heading(ax, 0.075, y, "Responsibilities")
        y = bullets(ax, 0.075, y, [
            "Profile Agent — normalises declared skills, projects, certifications, and resume text into evidence-bearing profile skills.",
            "Skill Gap Agent — compares the profile with role requirements and orders gaps by priority and prerequisites.",
            "Resource Agent — selects difficulty-matched resources from a curated library; Planning Agent packs the tasks into weeks.",
            "Evaluation Agent — scores weighted questions, breaks accuracy down by concept, and flags any concept below 60%.",
            "Adaptive Agent — inserts targeted reinforcement and a re-assessment before the blocked module; the learner decides.",
            "Ask Agent — answers “why”, “what next”, and “how close” from the live learner state rather than a generic script.",
        ], width=92, size=9.1, gap=0.008)
        pdf.savefig(fig); plt.close(fig)

        # 07 — Adaptive scenario
        fig, ax = new_page(pdf, 7, "The centrepiece: evidence changes the path", "04 / Adaptation")
        y = 0.76
        y = paragraph(ax, 0.075, y, "The demo learner, Alex, targets Machine Learning Engineer. Alex has strong programming foundations but weak mathematical evidence. The initial roadmap starts at Statistics. Alex takes the Statistics Checkpoint and scores 48%. The Evaluation Agent flags Probability and Probability Distributions, and the Adaptive Agent proposes reinforcement before Machine Learning.",
                       width=98, size=9.7)
        add_image(fig, assets["adaptive"], 0.075, 0.40, 0.85, max_h=0.31)
        y = 0.34
        y = heading(ax, 0.075, y, "Why this is agentic, not cosmetic")
        y = bullets(ax, 0.075, y, [
            "The change is triggered by stored evidence, not by a scripted animation.",
            "The revised path is generated from the dependency graph, so reinforcement lands before the dependent module.",
            "The proposal is reversible: the learner can keep the current plan and the rejection is recorded.",
            "The same evidence is available to Ask EduPath, so “why did my roadmap change?” has a concrete answer.",
        ], width=92, size=9.2)
        pdf.savefig(fig); plt.close(fig)

        # 08 — skill gap chart
        fig, ax = new_page(pdf, 8, "Evidence snapshot: Alex vs. the role", "05 / Evidence")
        y = 0.76
        y = paragraph(ax, 0.075, y, "The skill-gap analysis is the reasoning step that makes the plan personal. Alex’s programming evidence is already at or near the required level, while statistics, probability, and the applied ML chain are the real work. That is why the roadmap skips what Alex already knows and starts where the gap is widest.",
                       width=98, size=9.7)
        add_image(fig, assets["skill-gaps"], 0.075, 0.35, 0.85, max_h=0.34)
        y = 0.29
        y = paragraph(ax, 0.075, y, "The priority ordering is not arbitrary: Statistics and Probability are critical foundations for Machine Learning, and Model Evaluation follows model building. The roadmap therefore teaches the dependency chain in order instead of presenting a flat list of courses.",
                       width=98, size=9.3)
        pdf.savefig(fig); plt.close(fig)

        # Screenshot pages
        page_no = 9
        if shots:
            groups = [shots[i : i + 2] for i in range(0, len(shots), 2)]
            for group in groups:
                fig, ax = new_page(pdf, page_no, "Interface tour", "06 / Product")
                y = 0.76
                for p in group:
                    y = add_image(fig, p, 0.075, y - 0.30, 0.85, max_h=0.28)
                    caption(ax, 0.075, y - 0.015, screenshot_caption(p.name))
                    y -= 0.075
                pdf.savefig(fig); plt.close(fig)
                page_no += 1
        else:
            fig, ax = new_page(pdf, page_no, "Interface tour", "06 / Product")
            y = heading(ax, 0.075, 0.76, "Screenshots are generated by the capture script")
            y = paragraph(ax, 0.075, y, "Run `npm run report` after `node scripts/capture-screenshots.mjs` to populate this section. The report generator still produces a complete document when screenshots are absent.", width=96, size=10)
            pdf.savefig(fig); plt.close(fig)
            page_no += 1

        # PHP sidecar page
        fig, ax = new_page(pdf, page_no, "PHP sidecar: reports, feedback, and catalog", "07 / Server")
        page_no += 1
        y = 0.76
        y = paragraph(ax, 0.075, y, "The PHP layer is a small, optional sidecar. It is deliberately separate from the Next.js app so the Vercel deployment stays simple. When `NEXT_PUBLIC_PHP_API_URL` is set, the Progress page can save a printable report snapshot, the Feedback page stores a note in SQLite, and the Resource library can sync from the PHP catalog. When it is absent, the app falls back to local data and a browser-only note.",
                       width=98, size=9.6)
        add_image(fig, assets["php"], 0.075, 0.34, 0.85, max_h=0.28)
        y = 0.31
        y = heading(ax, 0.075, y, "Endpoints")
        y = table(ax, 0.075, y, [1.4, 3.5], [
            ["GET /api/health.php", "Service and catalog health"],
            ["POST /api/report.php", "Save a learner snapshot, return a report URL"],
            ["GET /api/report.php?id=", "Printable HTML report"],
            ["POST /api/feedback.php", "Validate and store feedback"],
            ["GET /api/resources.php", "List catalog resources, optionally by skill"],
            ["GET /admin/index.php", "Basic-auth admin inbox and report list"],
        ], ["Endpoint", "Purpose"], size=8.0, row_h=0.025)
        pdf.savefig(fig); plt.close(fig)

        # Implementation & security
        fig, ax = new_page(pdf, page_no, "Implementation and security notes", "08 / Engineering")
        page_no += 1
        y = 0.76
        y = heading(ax, 0.075, y, "Data model")
        y = bullets(ax, 0.075, y, [
            "LearnerProfile carries target role, weekly hours, preferences, skills (with evidence type and confidence), projects, certifications, and optional resume text.",
            "LearningPlan stores versioned tasks, weekly packing, status, and an optional pending change.",
            "AssessmentResult stores the score, raw answers, per-concept accuracy, weak concepts, and pass/reinforce status.",
            "PlanChange stores the trigger, reason, evidence list, before/after paths, proposed tasks, and the learner's decision.",
        ], width=92, size=9.2)
        y -= 0.015
        y = heading(ax, 0.075, y, "Security and reliability")
        y = bullets(ax, 0.075, y, [
            "PHP uses PDO prepared statements for every write and validates/limits incoming strings.",
            "CORS is allow-listed through EDUPATH_ALLOWED_ORIGINS; admin routes use Basic auth from environment variables.",
            "The SQLite file lives outside the public document root and is gitignored.",
            "The product degrades gracefully: failed PHP calls never block the core learning loop.",
            "The deterministic engine is the source of truth, which keeps the demo reproducible during review.",
        ], width=92, size=9.2)
        y -= 0.015
        y = heading(ax, 0.075, y, "Accessibility and craft")
        y = bullets(ax, 0.075, y, [
            "Reduced-motion support through MotionConfig and a CSS media query fallback.",
            "Keyboard focus rings, a skip link in the app shell, semantic buttons, and visible status text.",
            "Explanations pair color with words and evidence, not color alone.",
        ], width=92, size=9.2)
        pdf.savefig(fig); plt.close(fig)

        # Testing
        fig, ax = new_page(pdf, page_no, "Testing, validation, and results", "09 / Verification")
        page_no += 1
        y = 0.76
        y = heading(ax, 0.075, y, "Validation commands")
        y = table(ax, 0.075, y, [1.5, 3.6], [
            ["npm run lint", "ESLint over the app and components"],
            ["npm run typecheck", "TypeScript strict check"],
            ["npm run build", "Production build"],
            ["php -l", "Syntax check for each PHP sidecar file"],
            ["npm run report", "Regenerate this PDF"],
        ], ["Command", "Purpose"], size=8.2, row_h=0.030)
        y -= 0.02
        y = heading(ax, 0.075, y, "What the demo proves")
        y = bullets(ax, 0.075, y, [
            "A learner profile becomes a personalised gap analysis and a prerequisite-ordered roadmap.",
            "A real assessment produces a score and concept-level weaknesses, not just a pass/fail.",
            "The adaptive agent proposes a concrete revision and the learner retains control.",
            "The PHP sidecar adds persistence for submission-ready reports, feedback, and a live catalog.",
        ], width=92, size=9.2)
        y -= 0.02
        y = heading(ax, 0.075, y, "Known limits")
        y = bullets(ax, 0.075, y, [
            "The hosted demo stores learner state in localStorage; there are no accounts or cross-device sync yet.",
            "The deterministic Ask agent handles common intents but is not a general-purpose tutor.",
            "The PHP sidecar is optional and must be hosted separately from Vercel.",
        ], width=92, size=9.2)
        pdf.savefig(fig); plt.close(fig)

        # Future & conclusion
        fig, ax = new_page(pdf, page_no, "Limitations, future scope, and conclusion", "10 / Close")
        page_no += 1
        y = 0.76
        y = heading(ax, 0.075, y, "Future scope")
        y = bullets(ax, 0.075, y, [
            "Accounts and a server-side database for cross-device journeys and mentor review.",
            "More assessment banks, spaced review, retries with fresh items, and mastery over time.",
            "A Python FastAPI service for resume extraction, resource ranking, and grounded explanation generation.",
            "Cohort dashboards for colleges: stuck learners, common weak concepts, and roadmap completion.",
            "Share links and export options for mentors, panels, and portfolio evidence.",
        ], width=92, size=9.2)
        y -= 0.02
        y = heading(ax, 0.075, y, "Conclusion")
        y = paragraph(ax, 0.075, y, "EduPath AI is not a static study-plan template. It is a working, inspectable adaptive loop: a profile becomes evidence, evidence becomes a gap, the gap becomes a journey, and the journey changes when a checkpoint shows the learner is not ready. The learner stays in control, and every change can be explained. The optional PHP sidecar turns that loop into something an institution can review, store, and act on.",
                       width=96, size=10.1)
        y -= 0.02
        y = paragraph(ax, 0.075, y, "For a college submission, the project demonstrates full-stack product thinking: a typed Next.js frontend, deterministic agent logic, a real adaptive decision, a PHP persistence layer, a documented API boundary, and a report that captures the result end to end.", width=96, size=9.8)
        pdf.savefig(fig); plt.close(fig)

        # Appendix A
        fig, ax = new_page(pdf, page_no, "Appendix A · Structure and commands", "Appendix")
        page_no += 1
        y = 0.76
        y = heading(ax, 0.075, y, "Project structure")
        structure = """src/app/              routes: landing, onboarding, dashboard, gaps, roadmap,
                     assessment, progress, resources, feedback, ask, profile
src/components/       UI kit, shell, roadmap, adaptive diff, agent activity
src/lib/agents/       profile, skillgap, resource, planning, evaluation, adaptive, resume
src/lib/store.tsx     journey state + localStorage persistence
src/lib/php-api.ts    typed PHP client with graceful fallback
services/php/         optional PHP 8 sidecar (reports, feedback, resources, admin)
docs/                 screenshots and the generated project report"""
        ax.text(0.075, y, structure, transform=ax.transAxes, ha="left", va="top",
                fontsize=8.4, color=INK, family="DejaVu Sans Mono", linespacing=1.55)
        y -= 0.20
        y = heading(ax, 0.075, y, "Local run")
        commands = """npm install
npm run dev                 # http://localhost:3000
npm run php                 # optional PHP sidecar on :8080
NEXT_PUBLIC_PHP_API_URL=http://localhost:8080 npm run dev
npm run lint && npm run typecheck && npm run build
npm run report              # regenerate this PDF"""
        ax.text(0.075, y, commands, transform=ax.transAxes, ha="left", va="top",
                fontsize=8.6, color=INK, family="DejaVu Sans Mono", linespacing=1.7)
        y -= 0.18
        y = heading(ax, 0.075, y, "Environment")
        y = table(ax, 0.075, y, [2.0, 2.4], [
            ["NEXT_PUBLIC_PHP_API_URL", "Base URL for the optional PHP sidecar"],
            ["EDUPATH_ALLOWED_ORIGINS", "Comma-separated CORS allow-list"],
            ["EDUPATH_ADMIN_USER / PASS", "Basic-auth credentials for the admin page"],
            ["OPENAI_API_KEY", "Unused by the deterministic demo"],
        ], ["Variable", "Meaning"], size=8.0, row_h=0.026)
        pdf.savefig(fig); plt.close(fig)

        # Appendix B — brand assets
        fig, ax = new_page(pdf, page_no, "Appendix B · Brand assets and figures", "Appendix")
        y = 0.76
        y = paragraph(ax, 0.075, y, "The identity is generated from source SVGs and a small asset script. The mark, tile, wordmark, app icon, and OG image are part of the repository, so the report and the deployed product share one visual source.",
                       width=96, size=9.4)
        yy = 0.65
        for label, path, w, x in [
            ("Mark", mark, 0.16, 0.075),
            ("Tile", logo, 0.16, 0.26),
            ("Wordmark", wordmark, 0.36, 0.44),
        ]:
            if path.is_file():
                add_image(fig, path, x, yy - 0.10, w, max_h=0.10, border=False)
                ax.text(x, yy - 0.12, label, fontsize=7.6, color=MUTED, family="DejaVu Sans")
        if og.is_file():
            add_image(fig, og, 0.075, 0.32, 0.85, max_h=0.18)
            caption(ax, 0.075, 0.29, "Open Graph image (1200 × 630) generated from the same brand source.")
        y = 0.22
        y = heading(ax, 0.075, y, "Figure index")
        y = bullets(ax, 0.075, y, [
            "Figure 1 — System architecture",
            "Figure 2 — The agentic loop",
            "Figure 3 — The adaptive scenario",
            "Figure 4 — Alex vs. role requirements",
            "Figure 5 — Optional PHP sidecar",
        ], width=92, size=8.2, gap=0.002)
        pdf.savefig(fig); plt.close(fig)

    print(f"Wrote {PDF_PATH}")
    print(f"Assets: {ASSETS}")
    print(f"Screenshots used: {len(shots)}")


if __name__ == "__main__":
    main()
