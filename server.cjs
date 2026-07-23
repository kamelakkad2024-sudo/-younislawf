var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_vite = require("vite");
var import_nodemailer = __toESM(require("nodemailer"), 1);
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json());
var DATA_FILE = import_path.default.join(process.cwd(), "consultations.json");
function getConsultations() {
  try {
    if (import_fs.default.existsSync(DATA_FILE)) {
      const data = import_fs.default.readFileSync(DATA_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (e) {
    console.error("Error reading consultations file", e);
  }
  return [];
}
function saveConsultations(items) {
  try {
    import_fs.default.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
  } catch (e) {
    console.error("Error writing consultations file", e);
  }
}
var TARGET_EMAILS = [
  "younis3li93@gmail.com",
  "Info@younislawf.com",
  "kamel.akkad2024@gmail.com"
];
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});
app.get("/api/consultations", (req, res) => {
  const items = getConsultations();
  res.json(items);
});
app.post("/api/consultations", async (req, res) => {
  try {
    const { clientName, phone, email, complaintType, bookingDate, bookingDay, bookingTime, description } = req.body;
    if (!clientName || !phone || !complaintType) {
      return res.status(400).json({ error: "\u0627\u0644\u0627\u0633\u0645 \u0648\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641 \u0648\u0646\u0648\u0639 \u0627\u0644\u0634\u0643\u0648\u0649 \u062D\u0642\u0648\u0644 \u0625\u062C\u0628\u0627\u0631\u064A\u0629" });
    }
    const newConsultation = {
      id: "CONS-" + Date.now().toString().slice(-6),
      clientName,
      phone,
      email: email || "",
      complaintType,
      bookingDate: bookingDate || "",
      bookingDay: bookingDay || "",
      bookingTime: bookingTime || "",
      description: description || "",
      status: "\u062C\u062F\u064A\u062F",
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      notifiedEmails: TARGET_EMAILS
    };
    const consultations = getConsultations();
    consultations.unshift(newConsultation);
    saveConsultations(consultations);
    let emailSent = false;
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (smtpHost && smtpUser && smtpPass) {
      try {
        const transporter = import_nodemailer.default.createTransport({
          host: smtpHost,
          port: Number(process.env.SMTP_PORT) || 587,
          secure: false,
          auth: {
            user: smtpUser,
            pass: smtpPass
          }
        });
        const mailOptions = {
          from: `"\u0645\u0643\u062A\u0628 \u064A\u0648\u0646\u0633 \u0627\u0644\u0631\u0627\u0634\u062F\u064A \u0644\u0644\u0645\u062D\u0627\u0645\u0627\u0629" <${smtpUser}>`,
          to: TARGET_EMAILS.join(", "),
          subject: `\u062A\u0633\u062C\u064A\u0644 \u0634\u0643\u0648\u0649 / \u062D\u062C\u0632 \u062C\u062F\u064A\u062F: ${complaintType} - ${clientName}`,
          html: `
            <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px; background-color: #f4f6f5; color: #333;">
              <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 30px; border-radius: 8px; border-top: 4px solid #062b25;">
                <h2 style="color: #062b25; border-bottom: 2px solid #eee; padding-bottom: 10px;">\u062A\u0633\u062C\u064A\u0644 \u062C\u062F\u064A\u062F - \u0645\u0643\u062A\u0628 \u064A\u0648\u0646\u0633 \u0627\u0644\u0631\u0627\u0634\u062F\u064A \u0644\u0644\u0645\u062D\u0627\u0645\u0627\u0629</h2>
                <p><strong>\u0631\u0642\u0645 \u0627\u0644\u062A\u0633\u062C\u064A\u0644:</strong> ${newConsultation.id}</p>
                <p><strong>\u0627\u0633\u0645 \u0627\u0644\u0639\u0645\u064A\u0644:</strong> ${clientName}</p>
                <p><strong>\u0631\u0642\u0645 \u0627\u0644\u0647\u0627\u062A\u0641:</strong> <a href="tel:${phone}" dir="ltr">${phone}</a></p>
                <p><strong>\u0627\u0644\u0628\u0631\u064A\u062F \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A:</strong> ${email || "\u063A\u064A\u0631 \u0645\u062A\u0648\u0641\u0631"}</p>
                <p><strong>\u0646\u0648\u0639 \u0627\u0644\u0634\u0643\u0648\u0649 / \u0627\u0644\u062F\u0639\u0648\u0649:</strong> <span style="background: #062b25; color: #d4af94; padding: 4px 8px; border-radius: 4px; font-weight: bold;">${complaintType}</span></p>
                <p><strong>\u0627\u0644\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0645\u062E\u062A\u0627\u0631:</strong> ${bookingDate || "\u063A\u064A\u0631 \u0645\u062D\u062F\u062F"}</p>
                <p><strong>\u0627\u0644\u064A\u0648\u0645:</strong> ${bookingDay || "\u063A\u064A\u0631 \u0645\u062D\u062F\u062F"}</p>
                <p><strong>\u0648\u0642\u062A \u0627\u0644\u062D\u062C\u0632:</strong> ${bookingTime || "\u063A\u064A\u0631 \u0645\u062D\u062F\u062F"}</p>
                <p><strong>\u0645\u0644\u0627\u062D\u0638\u0627\u062A / \u062A\u0641\u0627\u0635\u064A\u0644 \u0627\u0644\u0634\u0643\u0648\u0649:</strong></p>
                <div style="background: #f9f9f9; padding: 15px; border-radius: 6px; border-right: 4px solid #d4af94; margin-top: 10px;">
                  ${description ? description.replace(/\\n/g, "<br>") : "\u0644\u0627 \u062A\u0648\u062C\u062F \u062A\u0641\u0627\u0635\u064A\u0644 \u0625\u0636\u0627\u0641\u064A\u0629"}
                </div>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
                <p style="font-size: 12px; color: #777; text-align: center;">\u0625\u064A\u0645\u064A\u0644\u0627\u062A \u0627\u0644\u0625\u062F\u0627\u0631\u0629 \u0627\u0644\u0645\u0633\u062A\u0644\u0645\u0629: younis3li93@gmail.com \u0648 Info@younislawf.com \u0648 kamel.akkad2024@gmail.com</p>
              </div>
            </div>
          `
        };
        await transporter.sendMail(mailOptions);
        emailSent = true;
      } catch (mailErr) {
        console.error("Nodemailer dispatch error:", mailErr);
      }
    } else {
      console.log(`[Email Simulation] Consultation ${newConsultation.id} registered. Notification queued for: ${TARGET_EMAILS.join(", ")}`);
    }
    res.status(201).json({
      success: true,
      message: "\u062A\u0645 \u062A\u0633\u062C\u064A\u0644 \u0627\u0644\u0634\u0643\u0648\u0649 \u0648\u0627\u0644\u062D\u062C\u0632 \u0628\u0646\u062C\u0627\u062D \u0648\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0625\u0634\u0639\u0627\u0631 \u0644\u0644\u0625\u062F\u0627\u0631\u0629",
      consultation: newConsultation,
      emailSent
    });
  } catch (err) {
    console.error("Error creating consultation:", err);
    res.status(500).json({ error: "\u062D\u062F\u062B \u062E\u0637\u0623 \u0623\u062B\u0646\u0627\u0621 \u062D\u0641\u0638 \u0627\u0644\u062A\u0633\u062C\u064A\u0644" });
  }
});
app.patch("/api/consultations/:id", (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const consultations = getConsultations();
    const index = consultations.findIndex((c) => c.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "\u0627\u0644\u0637\u0644\u0628 \u063A\u064A\u0631 \u0645\u0648\u062C\u0648\u062F" });
    }
    if (status) {
      consultations[index].status = status;
    }
    saveConsultations(consultations);
    res.json({ success: true, consultation: consultations[index] });
  } catch (err) {
    res.status(500).json({ error: "\u062E\u0637\u0623 \u0641\u064A \u062A\u062D\u062F\u064A\u062B \u0627\u0644\u0637\u0644\u0628" });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Law Firm Server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
