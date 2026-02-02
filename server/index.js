const express = require('express');
const path = require('path');
const cors = require('cors');
const morgan = require('morgan');
const multer = require('multer');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 3000;

const publicDir = path.join(__dirname, '..', 'public');
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9_.-]/g, '_');
    const stamped = `${Date.now()}-${safeName}`;
    cb(null, stamped);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/png',
      'image/jpeg'
    ];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type. Allowed: PDF, DOCX, PNG, JPG.'));
    }
  }
});

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(express.static(publicDir, { extensions: ['html'] }));

// Friendly routes for primary pages to avoid 404s when extensions are omitted.
app.get(['/', '/index', '/index.html'], (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});
app.get(['/upload', '/upload.html'], (req, res) => {
  res.sendFile(path.join(publicDir, 'upload.html'));
});
app.get(['/player', '/player.html'], (req, res) => {
  res.sendFile(path.join(publicDir, 'player.html'));
});
app.get(['/about', '/about.html'], (req, res) => {
  res.sendFile(path.join(publicDir, 'about.html'));
});
app.get(['/subscribe', '/subscribe.html'], (req, res) => {
  res.sendFile(path.join(publicDir, 'subscribe.html'));
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', app: 'Maqroo', time: new Date().toISOString() });
});

app.post('/api/upload', upload.single('file'), (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const placeholderText = 'نص تجريبي: سيتم ربط OCR/Parsing حقيقي لاحقاً.';

  res.json({
    fileId: file.filename,
    originalName: file.originalname,
    size: file.size,
    mime: file.mimetype,
    message: 'تم الرفع بنجاح. تم الحفظ في uploads/.',
    textSnippet: placeholderText
  });
});

app.post('/api/ocr', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image provided' });
  }

  // Placeholder: wire real OCR (e.g., Tesseract) here.
  res.json({
    text: 'OCR Placeholder: سيتم إضافة استخراج النص قريباً.',
    fileId: req.file.filename
  });
});

app.post('/api/tts', (req, res) => {
  const { text, voice = 'ar', speed = 1.0 } = req.body || {};
  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  // Placeholder: connect to cloud TTS and return audio URL.
  res.json({
    message: 'Placeholder TTS response. استخدم Speech Synthesis في المتصفح مؤقتاً.',
    voice,
    speed,
    spokenText: text
  });
});

app.use((err, req, res, next) => {
  // Minimal error handler for predictable JSON responses.
  const status = err.status || 400;
  res.status(status).json({ error: err.message || 'Unexpected error' });
});

app.listen(port, () => {
  console.log(`Maqroo server running on http://localhost:${port}`);
});
