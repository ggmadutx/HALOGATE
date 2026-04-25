/**
 * Document Storage Service
 *
 * Handles file uploads for DPA engagement documents
 */

import multer from "multer";
import path from "path";
import fs from "fs";
import { randomUUID } from "crypto";

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(process.cwd(), "uploads", "coc-documents");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Configure multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueId = randomUUID();
    const ext = path.extname(file.originalname);
    const filename = `${uniqueId}${ext}`;
    cb(null, filename);
  },
});

// File filter to accept only specific file types
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMimes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "text/plain",
    "image/png",
    "image/jpeg",
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        "Invalid file type. Only PDF, DOC, DOCX, XLS, XLSX, TXT, PNG, and JPG files are allowed.",
      ),
    );
  }
};

// Create multer upload instance
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
});

/**
 * Get document metadata from uploaded file
 */
export function getDocumentMetadata(file: Express.Multer.File) {
  return {
    id: path.parse(file.filename).name,
    name: file.originalname,
    type: file.mimetype,
    size: file.size,
    uploadedAt: new Date().toISOString(),
    url: `/api/coc/documents/${file.filename}`,
  };
}

/**
 * Delete a document file
 */
export function deleteDocument(filename: string): void {
  const filePath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

/**
 * Get document file path
 */
export function getDocumentPath(filename: string): string {
  return path.join(UPLOADS_DIR, filename);
}
