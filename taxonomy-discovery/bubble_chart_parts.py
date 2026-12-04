"""One bubble chart per part of the 2026 taxonomy: that part's agendas, one column per area.

Same data as `bubble_chart_combined.py --from-db` (sources the pipeline classified into each agenda, each source counted
once in its best-fitting agenda). All six charts share one bubble scale, so sizes compare across charts. A part that is a
single area is split into columns of at most three agendas. Free (no LLM calls).

    uv run python bubble_chart_parts.py   # writes results/part-bubbles-1.png ... part-bubbles-6.png
"""

import re

import matplotlib.pyplot as plt
from matplotlib.patches import Circle

import bubble_chart_combined as combined

OUT_DIR = combined.HERE / "results"
INK, MUTED, SURFACE = combined.INK, combined.MUTED, combined.SURFACE

# Layout in inches (the axes use 1 data unit = 1 inch)
COL_W = 4.1          # width of one column
R_MAX = 0.55         # radius of the largest agenda bubble in any part
BX = 0.65            # bubble centre, from the column's left edge
LX = 1.35            # label start, from the column's left edge
LINE = 0.19          # height of one 12pt label line (12pt x 1.12 spacing)
AREA_HEAD = 0.75     # area heading, its source count and the coloured rule
ROW_GAP = 0.22       # space between agenda rows
MAX_PER_COL = 3      # agendas per column for single-area parts


def strip_number(name: str) -> str:
    return re.sub(r"^[IVX]+\.\s*|^\d+(\.\d+)?\.?\s*", "", name)


def row_height(k: float, n: int, name: str) -> float:
    lines = len(combined.wrap(name, 22))
    return max(2 * k * max(n, 1) ** 0.5, LINE * lines + 0.3) + ROW_GAP


def draw_part(p: int, k: float) -> None:
    part, colour = combined.PARTS[p]
    areas = combined.TAXONOMY[p]
    if len(areas) == 1:  # one area: split its agendas into columns with no area heading
        agendas = areas[0][1]
        columns = [(None, agendas[i:i + MAX_PER_COL]) for i in range(0, len(agendas), MAX_PER_COL)]
    else:
        columns = [(strip_number(area), agendas) for area, agendas in areas]

    def column_height(head, agendas) -> float:
        return (AREA_HEAD if head else 0) + sum(row_height(k, a[2], a[1]) for a in agendas)

    body_h = max(column_height(h, a) for h, a in columns)
    height, width = body_h + 0.75, max(COL_W * len(columns) + 0.45, 6.4)  # wide enough for the footnote
    fig = plt.figure(figsize=(width, height), facecolor=SURFACE)
    ax = fig.add_axes((0, 0, 1, 1))
    ax.set_xlim(0, width)
    ax.set_ylim(0, height)
    ax.set_aspect("equal")
    ax.axis("off")

    for c, (head, agendas) in enumerate(columns):
        x0, y = 0.15 + c * COL_W, height - 0.2
        if head:
            ax.text(x0, y, head, ha="left", va="top", fontsize=14, fontweight="bold", color=INK)
            ax.text(x0, y - 0.3, f"{sum(a[2] for a in agendas)} sources", ha="left", va="top", fontsize=11,
                    color=MUTED)
            ax.plot([x0, x0 + COL_W - 0.35], [y - 0.62, y - 0.62], color=colour, linewidth=3.5,
                    solid_capstyle="round")
            y -= AREA_HEAD + 0.05
        for aid, name, n, _, _ in agendas:
            h = row_height(k, n, name)
            cy = y - (h - ROW_GAP) / 2
            r = k * max(n, 1) ** 0.5
            ax.add_patch(Circle((x0 + BX, cy), r, facecolor=colour, alpha=0.28, edgecolor="none"))
            ax.add_patch(Circle((x0 + BX, cy), r, facecolor="none", edgecolor=colour, linewidth=2.2))
            lines = combined.wrap(name, 22)
            top = cy + (LINE * len(lines) + 0.25) / 2
            ax.text(x0 + LX, top, "\n".join(lines), ha="left", va="top", fontsize=12, fontweight="bold",
                    color=INK, linespacing=1.12)
            ax.text(x0 + LX, top - LINE * len(lines) - 0.05, f"{n} sources", ha="left", va="top", fontsize=10.5,
                    color=MUTED)
            y -= h

    ax.text(0.15, 0.12, "Bubble area = sources classified into each agenda. Same scale in every chart.",
            ha="left", va="bottom", fontsize=10, color=MUTED)
    out = OUT_DIR / f"part-bubbles-{p + 1}.png"
    fig.savefig(out, dpi=150, facecolor=fig.get_facecolor())
    plt.close(fig)
    print(f"Wrote {out.name}  ({strip_number(part)}: {sum(a[2] for _, ags in areas for a in ags)} sources)")


def main() -> None:
    combined.use_classified_counts()
    biggest = max(a[2] for areas in combined.TAXONOMY.values() for _, ags in areas for a in ags)
    k = R_MAX / biggest ** 0.5
    OUT_DIR.mkdir(exist_ok=True)
    for p in range(len(combined.PARTS)):
        draw_part(p, k)


if __name__ == "__main__":
    main()
