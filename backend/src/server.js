import nodemailer from "nodemailer";
import { createServer } from "node:http";
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rename, stat } from "node:fs/promises";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";

const PORT = Number(process.env.PORT || 4000);
const FRONTEND_URL = process.env.FRONTEND_URL || "https://codecontenu4.netlify.app";
const CONTACT_TO = process.env.CONTACT_TO || "asraaznarulrich@gmail.com";
const MEDIA_DIR = process.env.MEDIA_DIR || "/var/data/media";
const MEDIA_FILE = join(MEDIA_DIR, "codecontenu-presentation.mp4");
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

const contactAttempts = new Map();
const CONTACT_WINDOW_MS = 10 * 60 * 1000;
const CONTACT_MAX_ATTEMPTS = 5;

function setSecurityHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  response.setHeader("Cache-Control", "no-store");
}

function setCorsHeaders(request, response) {
  const origin = request.headers.origin;
  if (!origin || origin === FRONTEND_URL) {
    if (origin) response.setHeader("Access-Control-Allow-Origin", origin);
    response.setHeader("Vary", "Origin");
  }
  response.setHeader("Access-Control-Allow-Methods", "GET, HEAD, POST, PUT, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Media-Upload-Token");
}

function isOriginAllowed(request) {
  const origin = request.headers.origin;
  return !origin || origin === FRONTEND_URL;
}

function isContactRateLimited(request) {
  const now = Date.now();
  const key = request.headers["x-forwarded-for"]?.split(",")[0]?.trim() || request.socket.remoteAddress || "unknown";
  const previous = contactAttempts.get(key) || [];
  const recent = previous.filter((timestamp) => now - timestamp < CONTACT_WINDOW_MS);
  if (recent.length >= CONTACT_MAX_ATTEMPTS) {
    contactAttempts.set(key, recent);
    return true;
  }
  recent.push(now);
  contactAttempts.set(key, recent);
  return false;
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
  setSecurityHeaders(response);
  setCorsHeaders(request, response);
  if (request.method === "OPTIONS") {
    if (!isOriginAllowed(request)) { response.writeHead(403); response.end(); return; }
    response.writeHead(204); response.end(); return;
  }
  if ((request.method === "POST" || request.method === "PUT") && !isOriginAllowed(request)) {
    sendJson(response, 403, { error: "Origine non autorisée." });
    request.resume();
    return;
  }

  const pathname = new URL(request.url || "/", "http://localhost").pathname;
  if (request.method === "GET" && pathname === "/") {
    sendJson(response, 200, { name: "Alafi Portfolio API", status: "running", health: "/api/health" });
    return;
  }
  if (request.method === "GET" && pathname === "/api/health") {
    sendJson(response, 200, { status: "ok", service: "alafi-portfolio-api" });
    return;
  }

  if (pathname === "/api/media/portfolio" && (request.method === "GET" || request.method === "HEAD")) {
    try {
      const info = await stat(MEDIA_FILE);
      const range = request.headers.range;
      const commonHeaders = {
        "Content-Type": "video/mp4",
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=3600",
      };
      if (range) {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range);
        if (!match) { response.writeHead(416, { "Content-Range": `bytes */${info.size}` }); response.end(); return; }
        const start = match[1] ? Number(match[1]) : 0;
        const end = match[2] ? Math.min(Number(match[2]), info.size - 1) : info.size - 1;
        if (start > end || start >= info.size) {
          response.writeHead(416, { "Content-Range": `bytes */${info.size}` }); response.end(); return;
        }
        response.writeHead(206, { ...commonHeaders, "Content-Range": `bytes ${start}-${end}/${info.size}`, "Content-Length": end - start + 1 });
        if (request.method === "HEAD") { response.end(); return; }
        createReadStream(MEDIA_FILE, { start, end }).pipe(response);
      } else {
        response.writeHead(200, { ...commonHeaders, "Content-Length": info.size });
        if (request.method === "HEAD") { response.end(); return; }
        createReadStream(MEDIA_FILE).pipe(response);
      }
    } catch {
      sendJson(response, 404, { error: "La vidéo de présentation n'a pas encore été téléversée." });
    }
    return;
  }

  if (request.method === "PUT" && pathname === "/api/media/portfolio") {
    const uploadToken = process.env.MEDIA_UPLOAD_TOKEN;
    if (!uploadToken || request.headers["x-media-upload-token"] !== uploadToken) {
      sendJson(response, 401, { error: "Accès de téléversement non autorisé." });
      request.resume();
      return;
    }
    const contentType = String(request.headers["content-type"] || "").toLowerCase();
    const contentLength = Number(request.headers["content-length"] || 0);
    if (!contentType.startsWith("video/mp4")) {
      sendJson(response, 415, { error: "Le fichier doit être une vidéo MP4." });
      request.resume();
      return;
    }
    if (!contentLength || contentLength > MAX_VIDEO_BYTES) {
      sendJson(response, 413, { error: "La vidéo doit peser moins de 25 Mo." });
      request.resume();
      return;
    }
    try {
      await mkdir(MEDIA_DIR, { recursive: true });
      const temporaryFile = MEDIA_FILE + ".uploading";
      let received = 0;
      request.on("data", (chunk) => { received += chunk.length; });
      await pipeline(request, createWriteStream(temporaryFile, { flags: "w" }));
      if (received !== contentLength) throw new Error("Téléversement incomplet.");
      await rename(temporaryFile, MEDIA_FILE);
      sendJson(response, 200, { success: true, message: "Vidéo enregistrée.", url: "/api/media/portfolio", bytes: received });
    } catch (error) {
      console.error("Video upload error:", error);
      sendJson(response, 500, { error: "Impossible d'enregistrer la vidéo. Vérifie le disque persistant Render." });
    }
    return;
  }

  if (request.method === "POST" && pathname === "/api/contact") {
    if (isContactRateLimited(request)) {
      sendJson(response, 429, { error: "Trop de tentatives. Réessaie dans quelques minutes." });
      request.resume();
      return;
    }
    try {
      const data = await readJson(request);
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
