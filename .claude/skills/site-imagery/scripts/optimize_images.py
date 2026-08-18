"""Optimize site images: resize to target widths and convert to WebP.

Usage:
    python optimize_images.py <dir_or_file> [--widths 1600,800,400] [--quality 80]

Originals are never modified. Outputs land next to each source as
<stem>-<width>.webp (or <stem>.webp when the source is already narrower).
Prints a savings table at the end.
"""
import argparse
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow is required: pip install pillow")

EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp", ".tiff"}


def human(n: int) -> str:
    for unit in ("B", "KB", "MB"):
        if n < 1024:
            return f"{n:.0f} {unit}"
        n /= 1024
    return f"{n:.1f} GB"


def process(src: Path, widths: list[int], quality: int) -> list[tuple[str, int, int]]:
    rows = []
    with Image.open(src) as im:
        im = im.convert("RGBA") if im.mode == "P" else im
        has_alpha = im.mode == "RGBA" and im.getextrema()[3][0] < 255
        if not has_alpha and im.mode != "RGB":
            im = im.convert("RGB")
        src_size = src.stat().st_size
        made_any = False
        for w in sorted(set(widths), reverse=True):
            if im.width <= w:
                continue
            h = round(im.height * w / im.width)
            out = src.with_name(f"{src.stem}-{w}.webp")
            im.resize((w, h), Image.LANCZOS).save(out, "WEBP", quality=quality, method=6)
            rows.append((out.name, src_size, out.stat().st_size))
            made_any = True
        if not made_any:
            # source is already narrow — still produce a compressed webp copy
            out = src.with_name(f"{src.stem}.webp")
            if out != src:
                im.save(out, "WEBP", quality=quality, method=6)
                rows.append((out.name, src_size, out.stat().st_size))
    return rows


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("path")
    ap.add_argument("--widths", default="1600,800,400")
    ap.add_argument("--quality", type=int, default=80)
    args = ap.parse_args()

    root = Path(args.path)
    widths = [int(w) for w in args.widths.split(",") if w.strip()]
    files = (
        [root]
        if root.is_file()
        else [p for p in root.rglob("*") if p.suffix.lower() in EXTS and "-" not in p.stem[-5:]]
    )
    if not files:
        sys.exit(f"No images found under {root}")

    all_rows, errors = [], []
    for f in files:
        try:
            all_rows += process(f, widths, args.quality)
        except Exception as e:  # keep going: one broken file must not kill the batch
            errors.append(f"{f.name}: {e}")

    print(f"{'output':<45} {'source':>9} {'result':>9} {'saved':>7}")
    for name, before, after in all_rows:
        pct = 100 * (1 - after / before) if before else 0
        print(f"{name:<45} {human(before):>9} {human(after):>9} {pct:>6.0f}%")
    total_b = sum(r[1] for r in all_rows)
    total_a = sum(r[2] for r in all_rows)
    if all_rows:
        print(f"{'TOTAL':<45} {human(total_b):>9} {human(total_a):>9}")
    for e in errors:
        print("ERROR:", e, file=sys.stderr)
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
