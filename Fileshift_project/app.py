"""Local Flask UI for the file converter."""
import shutil
import tempfile
import uuid
import zipfile
from pathlib import Path

from flask import Flask, jsonify, render_template, request, send_file

from converters import (
    CONVERSIONS,
    LO_HINT,
    SOFFICE,
    ConversionError,
    file_type,
    images_to_pdf,
)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 100 * 1024 * 1024  # 100 MB
RESULTS = {}  # token -> (path, temp dir) — fine for the local dev server


@app.get("/")
def index():
    options = {}
    for (inp, out) in CONVERSIONS:
        if inp in ("pptx", "docx") and not SOFFICE:
            continue  # libreoffice missing: hide these targets
        options.setdefault(inp, []).append(out)
    return render_template("index.html", options=options, lo=bool(SOFFICE), hint=LO_HINT)


@app.post("/convert")
def convert():
    files = [f for f in request.files.getlist("files") if f and f.filename]
    target = request.form.get("target", "")
    if not files:
        return jsonify(error="Choose a file first."), 400
    types = {file_type(f.filename) for f in files}
    if None in types:
        return jsonify(error="Unsupported file type. Use PPTX, DOCX, PDF, JPG, PNG, WEBP or BMP."), 400
    if len(types) != 1:
        return jsonify(error="All files must be the same type."), 400
    in_type = types.pop()
    fn = CONVERSIONS.get((in_type, target))
    if not fn:
        valid = ", ".join(t.upper() for (i, t) in CONVERSIONS if i == in_type) or "none"
        return jsonify(error=f"Cannot convert {in_type.upper()} to {target.upper()}. Valid targets: {valid}."), 400
    if in_type in ("pptx", "docx") and not SOFFICE:
        return jsonify(error=LO_HINT), 400

    tmp = tempfile.mkdtemp(prefix="fileconv_")
    try:
        srcs = []
        for i, f in enumerate(files):
            p = Path(tmp) / f"{i}_{Path(f.filename).name}"
            f.save(p)
            if p.stat().st_size == 0:
                raise ConversionError(f"{Path(f.filename).name} is empty.")
            srcs.append(str(p))
        src = srcs if in_type == "image" else srcs[0]
        dst = Path(tmp) / f"{Path(files[0].filename).stem}.{target}"
        merge = request.form.get("merge", "1") != "0"
        if in_type == "image" and len(srcs) > 1 and not merge:
            # Keep images as separate PDFs, delivered as one zip.
            out = str(Path(tmp) / f"{Path(files[0].filename).stem}_pdfs.zip")
            with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED) as z:
                for i, s in enumerate(srcs, 1):
                    pdf = images_to_pdf(s, str(Path(tmp) / f"single_{i}.pdf"))
                    z.write(pdf, arcname=f"{Path(files[i - 1].filename).stem}.pdf")
        else:
            out = fn(src, dst)
        token = uuid.uuid4().hex
        RESULTS[token] = (out, tmp)
        return jsonify(url=f"/download/{token}", name=Path(out).name, size=Path(out).stat().st_size)
    except ConversionError as exc:
        shutil.rmtree(tmp, ignore_errors=True)
        return jsonify(error=str(exc)), 400
    except Exception:
        shutil.rmtree(tmp, ignore_errors=True)
        return jsonify(error="Conversion failed. The file may be corrupted."), 500


@app.get("/download/<token>")
def download(token):
    item = RESULTS.pop(token, None)
    if not item:
        return "File expired or not found.", 404
    path, tmp = item
    resp = send_file(path, as_attachment=True, download_name=Path(path).name)
    resp.call_on_close(lambda: shutil.rmtree(tmp, ignore_errors=True))  # clean up after download
    return resp


@app.errorhandler(413)
def too_large(_):
    return jsonify(error="Files are too large (limit 100 MB)."), 413


if __name__ == "__main__":
    if not SOFFICE:
        print(LO_HINT)
    app.run(debug=False)
