// ============================================================
//  Engineering Tutor - Server (Razorpay + CMS Admin)
//  Run:  npm install  &&  npm start
//  Serves the static site, Razorpay payments, and a CMS admin API.
// ============================================================

require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const compression = require("compression");

const app = express();
const PORT = process.env.PORT || 3000;
app.set("trust proxy", 1);
const DATA_FILE = path.join(__dirname, "data", "content.json");

// ---------- Middleware ----------
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "*" }));
app.use(express.json());
app.use(compression());

// Security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(express.static(path.join(__dirname, "public"))); // serve HTML/CSS/JS

// ---------- Helpers: content store ----------
function loadContent() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch (e) {
    return { site: {}, flagship: [], extra: [] };
  }
}
function saveContent(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// ---------- Helpers: simple JSON collections ----------
function loadJson(name) {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, "data", name), "utf8")); }
  catch (e) { return []; }
}
function saveJson(name, data) {
  fs.writeFileSync(path.join(__dirname, "data", name), JSON.stringify(data, null, 2));
}

// ---------- Razorpay client ----------
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_SECRET_KEY,
});

// ---------- Admin auth (simple token) ----------
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Sahil7389";
function makeToken() {
  return crypto.randomBytes(24).toString("hex");
}
const validTokens = new Set();
function auth(req, res, next) {
  const t = req.headers["x-admin-token"];
  if (!t || !validTokens.has(t)) return res.status(401).json({ error: "Unauthorized" });
  next();
}

// ---------- Public config (no secret leaked) ----------
app.get("/api/config", (req, res) => {
  res.json({ keyId: process.env.RAZORPAY_KEY_ID, mode: process.env.RAZORPAY_MODE || "test" });
});

// ---------- Public content (for site rendering) ----------
app.get("/api/content", (req, res) => res.json(loadContent()));

// ---------- Admin login ----------
app.post("/api/admin/login", (req, res) => {
  const { password } = req.body || {};
  if (password === ADMIN_PASSWORD) {
    const token = makeToken();
    validTokens.add(token);
    return res.json({ ok: true, token });
  }
  res.status(401).json({ ok: false, error: "Wrong password" });
});

app.post("/api/admin/logout", auth, (req, res) => {
  validTokens.delete(req.headers["x-admin-token"]);
  res.json({ ok: true });
});

// ---------- Admin: get + update content ----------
app.get("/api/admin/content", auth, (req, res) => res.json(loadContent()));

app.put("/api/admin/content", auth, (req, res) => {
  try {
    const data = req.body;
    if (!data || typeof data !== "object") return res.status(400).json({ error: "Invalid" });
    saveContent(data);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "Save failed" });
  }
});

// Update a single flagship course (by slug)
app.put("/api/admin/course/:slug", auth, (req, res) => {
  const data = loadContent();
  const c = data.flagship.find(x => x.slug === req.params.slug);
  if (!c) return res.status(404).json({ error: "Not found" });
  Object.assign(c, req.body);
  saveContent(data);
  res.json({ ok: true, course: c });
});

// ---------- Certificates / Leaves / Receipts (admin) ----------
function collectionRoutes(name, idField = "id") {
  app.get(`/api/admin/${name}`, auth, (req, res) => res.json(loadJson(`${name}.json`)));
  app.post(`/api/admin/${name}`, auth, (req, res) => {
    const list = loadJson(`${name}.json`);
    const item = req.body;
    item[idField] = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    item.createdAt = new Date().toISOString();
    list.unshift(item);
    saveJson(`${name}.json`, list);
    res.json({ ok: true, item });
  });
  app.delete(`/api/admin/${name}/:id`, auth, (req, res) => {
    const list = loadJson(`${name}.json`).filter(x => x[idField] !== req.params.id);
    saveJson(`${name}.json`, list);
    res.json({ ok: true });
  });
}
collectionRoutes("certificates");
collectionRoutes("leaves");
collectionRoutes("receipts");

// Public: verify a certificate / receipt by id (for shareable links)
app.get("/api/certificate/:id", (req, res) => {
  const c = loadJson("certificates.json").find(x => x.id === req.params.id);
  res.json(c || { error: "not found" });
});
app.get("/api/receipt/:id", (req, res) => {
  const r = loadJson("receipts.json").find(x => x.id === req.params.id);
  res.json(r || { error: "not found" });
});

// ---------- Create order ----------
app.post("/api/order", async (req, res) => {
  try {
    const { amount, currency = "INR", course = "Course" } = req.body;
    if (!amount || isNaN(amount)) return res.status(400).json({ error: "Invalid amount" });
    const order = await razorpay.orders.create({
      amount: Math.round(Number(amount) * 100),
      currency,
      receipt: "rcpt_" + Date.now(),
      notes: { course },
    });
    res.json(order);
  } catch (err) {
    console.error("Order creation failed:", err.message);
    res.status(500).json({ error: "Could not create order" });
  }
});

// ---------- Verify payment signature ----------
app.post("/api/verify", (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature)
    return res.status(400).json({ ok: false, error: "Missing fields" });
  const body = razorpay_order_id + "|" + razorpay_payment_id;
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET_KEY).update(body).digest("hex");
  res.json({ ok: expected === razorpay_signature });
});

// ---------- Health ----------
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

// ---------- 404 catch-all ----------
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, "public", "404.html"));
});

app.listen(PORT, () => {
  console.log(`Engineering Tutor server running on http://localhost:${PORT}`);
  console.log(`Razorpay mode: ${process.env.RAZORPAY_MODE || "test"}`);
  console.log(`Admin dashboard: http://localhost:${PORT}/admin.html`);
});
