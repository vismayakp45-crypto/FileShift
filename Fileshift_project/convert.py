"""Command-line converter: python convert.py file.docx --to pdf"""
import argparse
import sys
from pathlib import Path

from converters import CONVERSIONS, LO_HINT, SOFFICE, ConversionError, file_type, targets_for


def main():
    ap = argparse.ArgumentParser(description="Convert PPTX, DOCX, images or PDF offline.")
    ap.add_argument("files", nargs="+", help="input file(s); multiple allowed only for images -> PDF")
    ap.add_argument("--to", required=True, choices=["pdf", "pptx", "docx", "png"], help="target format")
    ap.add_argument("-o", "--output", help="output path (default: next to the input)")
    args = ap.parse_args()

    types = {file_type(f) for f in args.files}
    if None in types:
        sys.exit("Error: unsupported file type. Use PPTX, DOCX, PDF, JPG, PNG, WEBP or BMP.")
    for f in args.files:
        if Path(f).is_file() and Path(f).stat().st_size == 0:
            sys.exit(f"Error: {Path(f).name} is empty.")
    if len(types) != 1:
        sys.exit("Error: all input files must be the same type.")
    in_type = types.pop()
    fn = CONVERSIONS.get((in_type, args.to))
    if not fn:
        valid = ", ".join(t.upper() for t in targets_for([in_type])) or "none"
        sys.exit(f"Error: cannot convert {in_type.upper()} to {args.to.upper()}. Valid targets: {valid}.")
    if in_type in ("pptx", "docx") and not SOFFICE:
        sys.exit("Error: " + LO_HINT)

    first = Path(args.files[0])
    dst = Path(args.output) if args.output else first.with_name(f"{first.stem}.{args.to}")
    src = args.files if in_type == "image" else args.files[0]
    try:
        out = fn(src, str(dst))
    except ConversionError as exc:
        sys.exit(f"Error: {exc}")
    print(f"Saved: {out}")


if __name__ == "__main__":
    main()
