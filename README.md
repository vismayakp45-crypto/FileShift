# 🚀 FileShift – Offline File Converter

**Convert Anything. Simply. Securely.**

FileShift is a modern, free, and privacy-focused offline file conversion web application built using Python and Flask. It allows users to convert documents and images between multiple formats, including PDF, Word, PowerPoint, and PNG.

With a clean, responsive interface and easy-to-use features, FileShift makes file conversion simple and efficient. All conversions are processed locally on your computer without uploading files to external servers.

---

## 🌟 About the Project

FileShift is designed to provide a simple and convenient solution for converting different types of files without depending on online conversion websites.

Users can upload their files, select the desired output format, convert them within seconds, and download the converted files directly to their devices.

The application focuses on three main principles:

- **Privacy:** Files are processed locally without external uploads.
- **Simplicity:** An intuitive interface makes conversion easy for everyone.
- **Efficiency:** Fast file processing with convenient download options.

---

## ✨ Key Features

### 📁 1. Multiple File Format Support
Convert documents and images between supported formats.

Supported file formats include:

- PDF (.pdf)
- Microsoft Word (.docx)
- Microsoft PowerPoint (.pptx)
- JPEG (.jpg, .jpeg)
- PNG (.png)
- WebP (.webp)
- Bitmap (.bmp)

### 🔄 2. Multiple Conversion Options
Choose your desired output format:

- PDF to PowerPoint
- Supported document conversions to Word
- Documents and images to PNG images

*Available conversions depend on the source file and the conversion implementation.*

### 🔒 3. Privacy and Security
- No external file uploads.
- Local file processing.
- No account registration required.
- Privacy-focused conversion experience.

### 🎨 4. Modern User Interface
- Attractive dark-themed design.
- Modern green and cyan gradient styling.
- Responsive layout.
- Smooth navigation.
- Clean and user-friendly interface.

### 📤 5. Drag and Drop File Upload
- Upload files using drag and drop.
- Browse and select files from your computer.
- Display selected file information.
- Remove selected files before conversion.

### 📥 6. Instant Download
After successful conversion, users can download their converted files directly to their devices.

### 🕒 7. Recent Conversions
View recently converted files through the Recent Conversions section.

### 🆓 8. Completely Free
FileShift is designed as a free file conversion solution without requiring an account or subscription.

### 📦 9. File Size Support
Supports file uploads up to 100 MB per file, as displayed in the application interface.

---

## 🛠️ Technologies Used

FileShift is developed using the following technologies:

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| Flask | Web application framework |
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend interactions |
| LibreOffice | Document conversion support |
| OS & Shutil | File and directory management |
| Subprocess | Running external conversion tools |
| Zipfile | Handling ZIP-based file formats |

---

## 📂 Project Structure

```text
FileShift/
│
├── app.py
├── convert.py
├── converters.py
├── requirements.txt
├── README.md
│
├── static/
│   ├── css/
│   ├── js/
│   └── images/
│
├── templates/
│   └── index.html
│
└── uploads/
```

### File Description

- **app.py** – Main Flask application responsible for handling web requests and application functionality.
- **convert.py** – Contains file conversion-related operations.
- **converters.py** – Implements the different file conversion functions.
- **requirements.txt** – Contains the Python dependencies required by the project.
- **README.md** – Project documentation.
- **static/** – Stores CSS, JavaScript, images, and other static resources.
- **templates/** – Contains HTML templates used by Flask.
- **uploads/** – Intended for storing uploaded files during processing.

---

## ⚙️ Installation and Setup

Follow these steps to run FileShift on your local computer.

### Step 1: Clone the Repository

Open your terminal or command prompt and run:

```bash
git clone https://github.com/YOUR-USERNAME/FileShift.git
```

### Step 2: Navigate to the Project Folder

```bash
cd FileShift
```

### Step 3: Create a Virtual Environment

```bash
python -m venv venv
```

### Step 4: Activate the Virtual Environment

**For Windows:**

```bash
venv\Scripts\activate
```

**For macOS/Linux:**

```bash
source venv/bin/activate
```

### Step 5: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 6: Install LibreOffice

Install LibreOffice if it is required by your conversion functions.

Official website:

https://www.libreoffice.org/download/download-libreoffice/

Make sure the LibreOffice executable is accessible to the application.

### Step 7: Run the Application

```bash
python app.py
```

### Step 8: Open in Your Browser

Visit:

```text
http://127.0.0.1:5000
```

Your FileShift application should now be running locally!

---

## 🖥️ How to Use FileShift

Using FileShift is simple and straightforward.

**Step 1:** Open FileShift in your web browser.

**Step 2:** Navigate to the Converter section.

**Step 3:** Upload your document or image using drag and drop or the Browse Files option.

**Step 4:** Select your desired output format:

- PowerPoint
- Word
- PNG Images

**Step 5:** Click the Convert button.

**Step 6:** Wait for the conversion process to complete.

**Step 7:** Once conversion is successful, click Download File to save the converted file.

**Step 8:** Use Convert Another to start a new conversion.

---

## 📸 Application Screenshots

Screenshots of the FileShift application can be added here to demonstrate its interface and functionality.

### 🏠 Home Page
Add your home page screenshot here.

### 📂 File Upload Section
Add your file upload screenshot here.

### 🔄 Converter Section
Add your converter screenshot here.

### ✅ Conversion Completed
Add your conversion success screenshot here.

To display screenshots, create a folder named `screenshots` in your repository and use:

```markdown
![FileShift Home Page](screenshots/home.png)

![File Upload](screenshots/upload.png)

![Converter](screenshots/converter.png)

![Conversion Completed](screenshots/success.png)
```

---

## 🔐 Privacy and Security

FileShift prioritizes user privacy by processing files locally on the computer running the application.

- Files do not need to be uploaded to external conversion services.
- No user account is required.
- File conversion is performed using local processing tools.
- Users can download their converted files directly.

**Note:** When running FileShift on a remote server, uploaded files are processed on that server rather than on the user's own computer. Proper file cleanup and access controls should be implemented for production deployments.

---

## 🎯 Project Objectives

The primary objectives of FileShift are:

1. To develop a free and accessible file conversion application.
2. To simplify document and image conversion.
3. To provide a modern and user-friendly web interface.
4. To reduce dependency on third-party online conversion websites.
5. To prioritize privacy through local file processing.
6. To provide a convenient way to upload, convert, and download files.

---

## 🔮 Future Enhancements

Some features that could be introduced in future versions include:

- Batch file conversion.
- Additional document and image formats.
- PDF compression.
- Image resizing and optimization.
- Conversion progress indicators.
- Improved conversion history management.
- Automatic temporary file cleanup.
- Improved mobile responsiveness.
- Custom output settings.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome!

If you would like to contribute:

1. Fork this repository.
2. Create a new branch.
3. Make your changes.
4. Commit your changes.
5. Submit a Pull Request.

---

## 📜 License

This project can be distributed under the MIT License.

If you choose MIT, add a `LICENSE` file containing the appropriate MIT License text and copyright information.

---

## 👨‍💻 Developer

**Project Name:** FileShift – Offline File Converter

**Project Type:** Web-Based File Conversion Application

**Backend:** Python & Flask

**Frontend:** HTML, CSS & JavaScript

**Main Goal:** Simple, Fast, Secure and Offline File Conversion.

---

## ⭐ Support

If you find FileShift useful, consider giving this repository a ⭐ on GitHub!

Your support and feedback help improve the project.

**FileShift – Convert Anything. Simply. Securely.**
