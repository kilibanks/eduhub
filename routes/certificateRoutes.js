import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  myCertificates,
  issueCertificate,
  downloadCertificate,
  validateIssue,
} from "../controllers/certificateController.js";

const router = express.Router();

router.get("/my-certificates", protect, myCertificates);
router.post("/generate", protect, validateIssue, issueCertificate);
router.get("/download/:id", protect, downloadCertificate);

export default router;
