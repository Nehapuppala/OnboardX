import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import httpError from "../utils/httpError.js";

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const EXTENSIONS = {
  "application/pdf": ".pdf",
  "image/png": ".png",
  "image/jpeg": ".jpg",
};

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // A random name avoids clashes and never trusts the name sent by the client.
    filename: (req, file, done) => done(null, crypto.randomUUID() + EXTENSIONS[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, done) => {
    if (EXTENSIONS[file.mimetype]) return done(null, true);
    done(httpError(400, "Only PDF, PNG and JPG files are allowed"));
  },
});

export const deleteUpload = async (fileName) => {
  if (fileName) await fs.promises.rm(path.join(UPLOAD_DIR, fileName), { force: true });
};

export default upload;
