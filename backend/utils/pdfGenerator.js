const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");

// Generates a simple event pass PDF for a user and returns the file path.
function generateEventPass({ userId, name, role, uniqueCode }) {
  return new Promise((resolve, reject) => {
    const dir = path.join(__dirname, "..", "passes");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const filePath = path.join(dir, `pass_${userId}_${uniqueCode}.pdf`);
    const doc = new PDFDocument({ size: "A5", margin: 40 });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    doc.fontSize(20).text("DIU 25 Years Celebration", { align: "center" });
    doc.moveDown();
    doc.fontSize(14).text("Official Event Pass", { align: "center" });
    doc.moveDown(2);

    doc.fontSize(12).text(`Name: ${name}`);
    doc.text(`Role: ${role}`);
    doc.text(`Pass ID: ${uniqueCode}`);
    doc.moveDown();
    doc
      .fontSize(10)
      .fillColor("gray")
      .text(
        "This pass grants entry to all DIU 25 Years Celebration events. Please present this pass at the venue gate.",
      );

    doc.end();

    stream.on("finish", () => resolve(filePath));
    stream.on("error", reject);
  });
}

module.exports = { generateEventPass };
