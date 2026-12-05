import { createServer } from "node:http";

const PORT = Number(process.env.PORT || 4000);
const FRONTEND_URL = process.env.FRONTEND_URL;
const CONTACT_TO = process.env.CONTACT_TO || "asraaznarulrich@gmail.com";
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL;

function setCorsHeaders(request, response) {
  const origin = request.headers.origin;
  const allowedOrigin = !origin || origin === FRONTEND_URL || origin === "https://codecontenu4.netlify.app" ? origin || "*" : null;
  if (allowedOrigin) {
    response.setHeader("Access-Control-Allow-Origin", allowedOrigin);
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

const server = createServer(async (request, response) => {
  setCorsHeaders(request, response);
  if (request.method === "OPTIONS") { response.writeHead(204); response.end(); return; }
  const pathname = new URL(request.url || "/", "http://localhost").pathname;

  if (request.method === "GET" && pathname === "/") {
    sendJson(response, 200, { name: "Alafi Portfolio API", status: "running", message: "Le backend est opérationnel.", health: "/api/health" });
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
      const subject = clean(data.subject, 150);
      const message = clean(data.message, 5000);
      if (!name || !email || !subject || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        sendJson(response, 400, { error: "Veuillez vérifier les champs du formulaire." });
        return;
      }
      if (!RESEND_API_KEY || !RESEND_FROM_EMAIL) {
        sendJson(response, 503, { error: "Le service de messagerie n'est pas encore configuré. Réessayez plus tard." });
        return;
      }

      const responseFromResend = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: "Bearer " + RESEND_API_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: RESEND_FROM_EMAIL,
          to: [CONTACT_TO],
          reply_to: email,
          subject: "[Portfolio] " + subject,
          text: "Nom : " + name + "\nEmail : " + email + "\nSujet : " + subject + "\n\n" + message,
          html: "<h2>Nouveau message depuis le portfolio</h2><p><b>Nom :</b> " + escapeHtml(name) + "</p><p><b>Email :</b> " + escapeHtml(email) + "</p><p><b>Sujet :</b> " + escapeHtml(subject) + "</p><p>" + escapeHtml(message).replace(/\n/g, "<br>") + "</p>",
        }),
      });
      if (!responseFromResend.ok) {
        const details = await responseFromResend.text();
        console.error("Resend error:", responseFromResend.status, details);
        sendJson(response, 502, { error: "Impossible d'envoyer le message pour le moment." });
        return;
      }
      sendJson(response, 200, { success: true, message: "Message envoyé." });
      return;
    } catch (error) {
      console.error("Contact endpoint error:", error);
      sendJson(response, 400, { error: "La demande n'a pas pu être traitée." });
      return;
    }
  }

  sendJson(response, 404, { error: "Route introuvable", path: pathname });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("API Alafi Portfolio disponible sur le port " + PORT);
});
