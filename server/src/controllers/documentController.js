import path from "node:path";
import Document from "../models/Document.js";
import httpError from "../utils/httpError.js";
import { isText } from "../utils/validate.js";
import { UPLOAD_DIR, deleteUpload } from "../middleware/upload.js";

// Runs before the file is saved, so a request that is not allowed stores nothing.
export const checkCanUpload = async (req, res, next) => {
  const document = await Document.findOne({
    _id: req.params.id,
    employee: req.user._id,
  }).select("+fileName");
  if (!document) throw httpError(404, "Document not found");
  if (document.status === "approved") {
    throw httpError(409, "This document is already approved");
  }
  req.document = document;
  next();
};

// POST /api/documents/:id/file (employee, own documents only)
export const uploadFile = async (req, res) => {
  if (!req.file) throw httpError(400, "Please choose a file");

  const { document } = req;
  const previousFile = document.fileName;
  document.set({
    fileName: req.file.filename,
    status: "submitted",
    submittedAt: new Date(),
    reviewNote: "",
  });
  await document.save();
  await deleteUpload(previousFile);
  res.json({ message: "Document submitted" });
};

// GET /api/documents/:id/file (the owner or HR)
export const downloadFile = async (req, res, next) => {
  const filter = { _id: req.params.id };
  if (req.user.role !== "hr") filter.employee = req.user._id;

  const document = await Document.findOne(filter).select("+fileName");
  if (!document?.fileName) throw httpError(404, "File not found");

  const name = document.title + path.extname(document.fileName);
  res.download(document.fileName, name, { root: UPLOAD_DIR }, (err) => {
    if (err && !res.headersSent) next(httpError(404, "File not found"));
  });
};

// PATCH /api/documents/:id/review (HR)
export const reviewDocument = async (req, res) => {
  const { status, note } = req.body ?? {};
  if (!["approved", "rejected"].includes(status)) {
    throw httpError(400, "status must be approved or rejected");
  }
  if (status === "rejected" && !isText(note)) {
    throw httpError(400, "Please give a reason for rejecting the document");
  }

  const document = await Document.findById(req.params.id);
  if (!document) throw httpError(404, "Document not found");
  if (document.status !== "submitted") {
    throw httpError(409, "Only submitted documents can be reviewed");
  }

  document.set({ status, reviewNote: status === "rejected" ? note : "" });
  await document.save();
  res.json({ document });
};

// DELETE /api/documents/:id (HR)
export const deleteDocument = async (req, res) => {
  const document = await Document.findByIdAndDelete(req.params.id).select("+fileName");
  if (!document) throw httpError(404, "Document not found");
  await deleteUpload(document.fileName);
  res.json({ message: "Document deleted" });
};
