// middlewares/upload.js
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// filename: timestamp-rand-originalsafe
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename(req, file, cb) {
    const safe = file.originalname
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9.\-_]/g, "");
    cb(null, `${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}-${safe}`);
  },
});

// allow certain mime types
function fileFilter(req, file, cb) {
  const allowedResume = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  const allowedIcons = ["image/png", "image/jpeg", "image/jpg", "image/svg+xml"];

  if (file.fieldname === "resume") {
    cb(null, allowedResume.includes(file.mimetype));
  } else if (file.fieldname === "companyicon") {
    cb(null, allowedIcons.includes(file.mimetype));
  } else {
    cb(null, false);
  }
}

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter,
});

module.exports = { upload, UPLOAD_DIR };
