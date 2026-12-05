import { createServer } from "node:http";
import nodemailer from "nodemailer";

const PORT = Number(process.env.PORT || 4000);
const FRONTEND_URL = process.env.FRONTEND_URL || "https://codecontenu4.netlify.app";
const CONTACT_TO = process.env.CONTACT_TO || "asraaznarulrich@gmail.com";

function setCorsHeaders(request, response) {
  const origin = request.headers.origin;
  const allowed = !origin || origin === FRONTEND_URL;
  if (allowed) {
    response.setHeader("Access-Control-Allow-Origin", origin || FRONTEND_URL);
    response.setHeader("Vary", "Origin");
  }
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendJson(response, status, payload) {
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = "";
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 12_000) {
        reject(new Error("Payload trop volumineux"));
        request.destroy();
      }
    });
    request.on("end", () => {
      try { resolve(JSON.parse(body || "{}")); }
      catch { reject(new Error("JSON invalide")); }
    });
    request.on("error", reject);
  });
}

function clean(value, maxLength) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function createMailer() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || "true") === "true",
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

const server = createServer(async (request, response) => {
  setCorsHeaders(request, response);
  if (request.method === "OPTIONS") { response.writeHead(204); response.end(); return; }

  const pathname = new URL(request.url || "/", "http://localhost").pathname;
  if (request.method === "GET" && pathname === "/") {
    sendJson(response, 200, { name: "Alafi Portfolio API", status: "running", health: "/api/health" });
    return;
  }
  if (request.method === "GET" && pathname === "/api/health") {
    sendJson(response, 200, { status: "ok", service: "alafi-portfolio-api" });
    return;
  }

  if (request.method === "POST" && pathname === "/api/contact") {
    try {
      const data = await readJson(request);
      // Champ piège anti-spam : les vrais visiteurs le laissent vide.
      if (clean(data.website, 200)) { sendJson(response, 200, { success: true }); return; }

      const name = clean(data.name, 100);
      const email = clean(data.email, 254);
      const subject = clean(data.subject, 150).replace(/[\r\n]+/g, " ");
      const message = clean(data.message, 5000);
      if (!name || !email || !subject || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        sendJson(response, 400, { error: "Veuillez vérifier les champs du formulaire." });
        return;
      }

      const transporter = createMailer();
      if (!transporter) {
        sendJson(response, 503, { error: "La messagerie du site n'est pas encore configurée." });
        return;
      }

      const textBody = "Nouveau message depuis le portfolio Codecontenu\n\nNom : " + name +
        "\nE-mail : " + email + "\nSujet : " + subject + "\n\nMessage :\n" + message;

      await transporter.sendMail({
        from: { name: "Portfolio Codecontenu", address: process.env.SMTP_USER },
        to: CONTACT_TO,
        replyTo: { name, address: email },
        subject: "[Portfolio] " + subject,
        text: textBody,
        html: "<h2>Nouveau message depuis le portfolio</h2><p><b>Nom :</b> " + escapeHtml(name) +
          "</p><p><b>E-mail :</b> " + escapeHtml(email) + "</p><p><b>Sujet :</b> " + escapeHtml(subject) +
          "</p><p><b>Message :</b><br>" + escapeHtml(message).replace(/\n/g, "<br>") + "</p>",
      });

      sendJson(response, 200, { success: true, message: "Message envoyé." });
    } catch (error) {
      console.error("Contact email error:", error);
      sendJson(response, 502, { error: "Le message n'a pas pu être envoyé. Réessayez plus tard." });
    }
    return;
  }

  sendJson(response, 404, { error: "Route introuvable", path: pathname });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("API Alafi Portfolio disponible sur le port " + PORT);
});
