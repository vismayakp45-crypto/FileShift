# FileShift

A fast, private file converter that runs entirely on your own computer. Convert PowerPoint, Word, images and PDF files in a clean web interface or from the command line. Nothing is uploaded to the cloud.

![FileShift screenshot](screenshots/home.png)

## Features

- 6 conversions between PDF, Word, PowerPoint and images
- 100% offline and private: your files never leave your computer
- Drag-and-drop upload with file cards, type badges and image thumbnails
- Merge several images into one PDF and reorder the pages by dragging
- Progress bar, success card with one-click download, and friendly error messages
- Dark and light themes
- Fully responsive single-page website design
- Command-line interface for quick conversions

## Supported conversions

| From | To | Powered by |
|---|---|---|
| PowerPoint (.pptx) | PDF | LibreOffice |
| Word (.docx) | PDF | LibreOffice |
| Images (JPG, PNG, WEBP, BMP) | PDF | Pillow |
| PDF | PowerPoint (.pptx) | PyMuPDF + python-pptx |
| PDF | Word (.docx) | pdf2docx |
| PDF | Images (PNG) | PyMuPDF |

## Tech stack

Python, Flask, HTML/CSS/JavaScript (no frameworks), LibreOffice, PyMuPDF, python-pptx, pdf2docx, Pillow

## Getting started

### Requirements

- Python 3.9 or newer
- [LibreOffice](https://www.libreoffice.org/download/) (needed for PowerPoint/Word to PDF)

### Install

```bash
git clone https://github.com/your-username/file-converter.git
cd file-converter
pip install -r requirements.txt
```

### Run the web app

```bash
python app.py
```

Then open http://127.0.0.1:5000 in your browser.

### Use the command line

```bash
python convert.py file.pptx --to pdf
python convert.py file.docx --to pdf
python convert.py img1.jpg img2.png --to pdf
python convert.py file.pdf --to pptx
python convert.py file.pdf --to docx
python convert.py file.pdf --to png
```

## Project structure

```
file-converter/
├── app.py            # Flask web app
├── convert.py        # Command-line interface
├── converters.py     # The six conversion functions
├── requirements.txt
├── templates/
│   └── index.html    # Website page
└── static/
    ├── style.css     # Styling and theme colors
    └── app.js        # Converter logic and page interactions
```

## Known limitations

- PDF to PowerPoint creates one image per slide, so the slides look identical to the PDF but the text isn't editable.
- PDF to Word works best with text-based PDFs. Complex layouts may shift, and scanned PDFs (photos of pages) need OCR, which isn't included.
- PowerPoint/Word to PDF requires LibreOffice to be installed.
- Maximum file size is 100 MB per file.

## Roadmap

- Excel to PDF and PDF to Excel
- OCR support for scanned PDFs
- Batch conversion with ZIP download

