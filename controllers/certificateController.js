import PDFDocument from "pdfkit";
import { body, validationResult } from "express-validator";
import Certificate from "../models/Certificate.js";
import Course from "../models/Course.js";

export const validateIssue = [
  body("courseId").notEmpty(),
  body("score").isInt({ min: 0, max: 100 }),
];

export const myCertificates = async (req, res) => {
  const certs = await Certificate.findByUser(req.user.id);

  const shaped = certs.map((c) => ({
    _id: c.id,
    courseTitle: c.courseTitle || "Course",
    score: c.score,
    date: c.issuedAt,
  }));
  res.json(shaped);
};

export const issueCertificate = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty())
    return res.status(400).json({ errors: errors.array() });

  const { courseId, score } = req.body;
  const course = await Course.findById(courseId);
  if (!course) return res.status(404).json({ message: "Course not found" });

  const cert = await Certificate.create({
    userId: req.user.id,
    courseId,
    score,
  });

  res.status(201).json(cert);
};

export const downloadCertificate = async (req, res) => {
  const cert = await Certificate.findById(req.params.id);
  if (!cert) return res.status(404).json({ message: "Certificate not found" });
  if (String(cert.userId) !== String(req.user.id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=certificate_${cert.id}.pdf`,
  );

  const doc = new PDFDocument({ size: "A4", margin: 50 });
  doc.pipe(res);

  doc.fontSize(22).text("KILI BANKS EDU HUB", { align: "center" });
  doc
    .moveDown(0.5)
    .fontSize(12)
    .text("Transforming education into quality based education", {
      align: "center",
      oblique: true,
    });
  doc.moveDown(2);

  doc.fontSize(18).text("Certificate of Completion", { align: "center" });
  doc.moveDown(1.5);

  doc.fontSize(14).text(`Awarded to: ${cert.userName}`, { align: "center" });
  doc
    .moveDown(0.5)
    .text(`For completing: ${cert.courseTitle}`, { align: "center" });
  doc.moveDown(0.5).text(`Score: ${cert.score}%`, { align: "center" });
  doc
    .moveDown(0.5)
    .text(`Date: ${new Date(cert.issuedAt).toLocaleDateString()}`, {
      align: "center",
    });

  doc.end();
};
