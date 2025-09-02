import PDFDocument from "pdfkit";
import { body, validationResult } from "express-validator";
import Certificate from "../models/Certificate.js";
import Course from "../models/Course.js";

export const validateIssue = [
  body("courseId").notEmpty(),
  body("score").isInt({ min: 0, max: 100 }),
];

export const myCertificates = async (req, res) => {
  const certs = await Certificate.find({ user: req.user._id })
    .populate("course", "title")
    .sort({ createdAt: -1 });

  // match frontend expected shape
  const shaped = certs.map((c) => ({
    _id: c._id,
    courseTitle: c.course?.title || "Course",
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
    user: req.user._id,
    course: courseId,
    score,
  });

  res.status(201).json(cert);
};

export const downloadCertificate = async (req, res) => {
  const cert = await Certificate.findById(req.params.id).populate(
    "user course"
  );
  if (!cert) return res.status(404).json({ message: "Certificate not found" });
  if (String(cert.user._id) !== String(req.user._id)) {
    return res.status(403).json({ message: "Forbidden" });
  }

  // Generate a simple PDF on the fly
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=certificate_${cert._id}.pdf`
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

  doc.fontSize(14).text(`Awarded to: ${cert.user.name}`, { align: "center" });
  doc
    .moveDown(0.5)
    .text(`For completing: ${cert.course.title}`, { align: "center" });
  doc.moveDown(0.5).text(`Score: ${cert.score}%`, { align: "center" });
  doc
    .moveDown(0.5)
    .text(`Date: ${new Date(cert.issuedAt).toLocaleDateString()}`, {
      align: "center",
    });

  doc.end();
};
