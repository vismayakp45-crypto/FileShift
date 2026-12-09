"""Six offline file converters. Every converter takes (src, dst) and returns the saved path."""
import os
import shutil
import subprocess
import tempfile
import zipfile
from pathlib import Path


class ConversionError(Exception):
    """User-facing error with a friendly message."""


IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def find_soffice():
    for name in ("soffice", "soffice.exe"):
        p = shutil.which(name)
        if p:
            return p
    common = [
        r"C:\Program Files\LibreOffice\program\soffice.exe",
        r"C:\Program Files (x86)\LibreOffice\program\soffice.exe",
        "/usr/bin/soffice",
        "/usr/local/bin/soffice",
        "/snap/bin/libreoffice",
        "/opt/libreoffice/program/soffice",
        "/Applications/LibreOffice.app/Contents/MacOS/soffice",
    ]
    for p in common:
        if os.path.isfile(p):
            return p
    for p in Path("/opt").glob("libreoffice*/program/soffice"):  # tarball installs
        return str(p)
    return None


SOFFICE = find_soffice()
LO_HINT = "LibreOffice not found. Install it from libreoffice.org (or add soffice to PATH) to enable PowerPoint/Word to PDF."


def file_type(name):
    ext = Path(name).suffix.lower()
    if ext == ".pptx":
        return "pptx"
    if ext == ".docx":
        return "docx"
    if ext == ".pdf":
        return "pdf"
    if ext in IMAGE_EXTS:
        return "image"
    return None


def targets_for(types):
    types = set(types)
    if len(types) != 1:
        return []
    t = types.pop()
    return [out for (inp, out) in CONVERSIONS if inp == t]


def unique(path):
    """Return path, or 'name (1).ext' etc., so existing files are never overwritten."""
    p = Path(path)
    base, i = p, 1
    while p.exists():
        p = base.with_name(f"{base.stem} ({i}){base.suffix}")
        i += 1
    return str(p)


def _check(src):
    p = Path(src)
    if not p.is_file():
        raise ConversionError(f"File not found: {src}")
    if p.stat().st_size == 0:
        raise ConversionError(f"{p.name} is empty.")
    return p


def _soffice_convert(src, dst, label):
    _check(src)
    if not SOFFICE:
        raise ConversionError(LO_HINT)
    with tempfile.TemporaryDirectory() as td:
        try:
            subprocess.run(
                [SOFFICE, "--headless", "--norestore", "--convert-to", "pdf", "--outdir", td, str(src)],
                capture_output=True, text=True, timeout=180, check=False,
            )
        except subprocess.TimeoutExpired:
            raise ConversionError("LibreOffice timed out while converting the file.")
        pdfs = list(Path(td).glob("*.pdf"))
        if not pdfs:
            raise ConversionError(f"Could not convert {Path(src).name}. The {label} file may be corrupted.")
        out = unique(dst)
        shutil.move(str(pdfs[0]), out)
        return out


def pptx_to_pdf(src, dst):
    return _soffice_convert(src, dst, "PowerPoint")


def docx_to_pdf(src, dst):
    return _soffice_convert(src, dst, "Word")


def images_to_pdf(src, dst):
    from PIL import Image, ImageOps, UnidentifiedImageError

    files = [src] if isinstance(src, str) else list(src)
    if not files:
        raise ConversionError("No images were provided.")
    imgs = []
    try:
        for f in files:
            _check(f)
            with Image.open(f) as raw:
                im = ImageOps.exif_transpose(raw)
                if im.mode in ("RGBA", "LA", "P"):
                    im = im.convert("RGBA")
                    bg = Image.new("RGB", im.size, "white")
                    bg.paste(im, mask=im.split()[-1])
                    im = bg
                else:
                    im = im.convert("RGB")
                imgs.append(im.copy())
        out = unique(dst)
        imgs[0].save(out, "PDF", save_all=True, append_images=imgs[1:])
        return out
    except (UnidentifiedImageError, OSError):
        raise ConversionError("An image is corrupted or not a supported format.")
    finally:
        for im in imgs:
            im.close()


def _open_pdf(src):
    import pymupdf as fitz  # PyMuPDF

    p = _check(src)
    try:
        doc = fitz.open(p)
    except Exception:
        raise ConversionError(f"Could not open {p.name}; the file may be corrupted.")
    if doc.needs_pass:
        doc.close()
        raise ConversionError(f"{p.name} is password-protected. Remove the password and try again.")
    return doc


def pdf_to_pptx(src, dst):
    from io import BytesIO

    from pptx import Presentation
    from pptx.util import Inches

    doc = _open_pdf(src)
    try:
        if doc.page_count == 0:
            raise ConversionError("The PDF has no pages.")
        prs = Presentation()
        prs.slide_width = Inches(doc[0].rect.width / 72)
        prs.slide_height = Inches(doc[0].rect.height / 72)
        blank = prs.slide_layouts[6]
        for page in doc:
            pix = page.get_pixmap(dpi=150)
            slide = prs.slides.add_slide(blank)
            slide.shapes.add_picture(
                BytesIO(pix.tobytes("png")), 0, 0, prs.slide_width, prs.slide_height
            )
    finally:
        doc.close()
    out = unique(dst)
    prs.save(out)
    return out


def pdf_to_docx(src, dst):
    _open_pdf(src).close()  # validates file and password
    from pdf2docx import Converter

    out = unique(dst)
    cv = None
    try:
        cv = Converter(str(src))
        cv.convert(out)
    except Exception as exc:
        raise ConversionError(f"Could not convert PDF to Word: {exc}")
    finally:
        if cv:
            cv.close()
    if not Path(out).exists():
        raise ConversionError("PDF to Word conversion produced no output.")
    return out


def pdf_to_images(src, dst):
    doc = _open_pdf(src)
    base = Path(dst).with_suffix(".png")  # single page -> PNG, many -> ZIP
    with tempfile.TemporaryDirectory() as td:
        files = []
        try:
            for i, page in enumerate(doc):
                f = Path(td) / f"{base.stem}_page_{i + 1}.png"
                page.get_pixmap(dpi=150).save(f)
                files.append(f)
        finally:
            doc.close()
        if not files:
            raise ConversionError("The PDF has no pages.")
        if len(files) == 1:
            out = unique(str(base))
            shutil.move(str(files[0]), out)
        else:
            out = unique(str(base.with_suffix(".zip")))
            with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
                for f in files:
                    z.write(f, arcname=f.name)
        return out


CONVERSIONS = {
    ("pptx", "pdf"): pptx_to_pdf,
    ("docx", "pdf"): docx_to_pdf,
    ("image", "pdf"): images_to_pdf,
    ("pdf", "pptx"): pdf_to_pptx,
    ("pdf", "docx"): pdf_to_docx,
    ("pdf", "png"): pdf_to_images,
}
