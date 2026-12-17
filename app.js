"use strict";
/* Nagpur Civic Reporter — MVP
   Photo report + optional Gemini AI classification + Leaflet map +
   localStorage persistence + complaint generator. No backend needed. */

const NAGPUR = [21.1458, 79.0882];
const TYPES = {
  Pothole: "🕳️", Garbage: "🗑️", Streetlight: "💡", Water: "💧",
  Road: "🚧", Drainage: "🌊", Traffic: "🚦", Other: "📌",
};
const SEV = ["", "Very low", "Low", "Medium", "High", "Critical"];
const STORE_KEY = "nagpur-civic-reports-v1";
const GEMINI_KEY = "nagpur-civic-gemini-key";

const $ = (id) => document.getElementById(id);
let photoData = null;          // data URL of uploaded photo
let pin = { lat: NAGPUR[0], lng: NAGPUR[1] };
let filter = "All";

const seed = [
  { id: "seed1", type: "Pothole", area: "Wardha Road, near Airport turn", severity: 4,
    desc: "Deep pothole in the middle lane. Two-wheelers swerve suddenly to avoid it, very risky at night.",
    name: "Sample", lat: 21.0922, lng: 79.0472, status: "Open", photo: null,
    createdAt: Date.now() - 86400000 * 2 },
  { id: "seed2", type: "Garbage", area: "Near Futala Lake, Dharampeth", severity: 3,
    desc: "Garbage pile near the lake walkway, not cleared for 3 days. Strong smell for morning walkers.",
    name: "Sample", lat: 21.1534, lng: 79.0451, status: "Open", photo: null,
    createdAt: Date.now() - 86400000 },
  { id: "seed3", type: "Streetlight", area: "Sitabuldi Main Road", severity: 2,
    desc: "Three consecutive streetlights not working. Stretch is fully dark after 8 pm.",
    name: "Sample", lat: 21.1463, lng: 79.0838, status: "Resolved", photo: null,
    createdAt: Date.now() - 86400000 * 5 },
];

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  localStorage.setItem(STORE_KEY, JSON.stringify(seed));
  return [...seed];
}
function save(reports) { localStorage.setItem(STORE_KEY, JSON.stringify(reports)); }
let reports = load();

/* ---------- Map ---------- */
const map = L.map("map").setView(NAGPUR, 12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "© OpenStreetMap contributors", maxZoom: 19,
}).addTo(map);

const pinMarker = L.marker(pin, { draggable: true }).addTo(map)
  .bindPopup("📍 Your report location — drag me or click the map");
pinMarker.on("dragend", () => {
  const p = pinMarker.getLatLng();
  pin = { lat: p.lat, lng: p.lng };
  updateLocText();
});
map.on("click", (e) => {
  pin = { lat: e.latlng.lat, lng: e.latlng.lng };
  pinMarker.setLatLng(pin);
  updateLocText();
});
function updateLocText() {
  $("loc-text").textContent =
    `Location: ${pin.lat.toFixed(5)}, ${pin.lng.toFixed(5)} — drag the pin or click the map to adjust.`;
}

let markers = [];
function renderMarkers() {
  markers.forEach((m) => m.remove());
  markers = reports
    .filter((r) => filter === "All" || r.type === filter)
    .map((r) => L.circleMarker([r.lat, r.lng], {
      radius: 9,
      color: r.status === "Resolved" ? "#22c55e" : r.severity >= 4 ? "#ef4444" : "#f59e0b",
      fillOpacity: 0.75,
    }).addTo(map).bindPopup(
      `<b>${TYPES[r.type] || "📌"} ${escapeHtml(r.type)}</b><br>${escapeHtml(r.area)}<br>` +
      `Severity: ${SEV[r.severity]} · ${r.status}`));
}

/* ---------- Photo ---------- */
const drop = $("drop"), photoInput = $("photo");
photoInput.addEventListener("change", () => handleFile(photoInput.files[0]));
["dragover", "dragleave", "drop"].forEach((ev) =>
  drop.addEventListener(ev, (e) => {
    e.preventDefault();
    drop.classList.toggle("over", ev === "dragover");
    if (ev === "drop") handleFile(e.dataTransfer.files[0]);
  }));

function handleFile(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => {
    // Downscale to keep localStorage small
    const img = new Image();
    img.onload = () => {
      const max = 900, scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      photoData = canvas.toDataURL("image/jpeg", 0.82);
      $("preview").src = photoData;
      $("preview").hidden = false;
      $("drop-text").hidden = true;
      $("ai-btn").disabled = false;
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

/* ---------- Location ---------- */
$("loc-btn").addEventListener("click", () => {
  if (!navigator.geolocation) return alert("Geolocation is not supported in this browser.");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      pin = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      pinMarker.setLatLng(pin);
      map.setView(pin, 15);
      updateLocText();
    },
    () => alert("Could not get your location. Click the map to pin the spot instead."),
    { enableHighAccuracy: true, timeout: 10000 });
});

/* ---------- AI classification (optional, user's own Gemini key) ---------- */
$("key-btn").addEventListener("click", () => {
  const existing = localStorage.getItem(GEMINI_KEY) || "";
  const key = prompt("Paste your Gemini API key (free from ai.google.dev). It is stored only in your browser:", existing);
  if (key !== null) {
    if (key.trim()) localStorage.setItem(GEMINI_KEY, key.trim());
    else localStorage.removeItem(GEMINI_KEY);
    alert(key.trim() ? "Key saved in your browser." : "Key removed.");
  }
});

$("ai-btn").addEventListener("click", async () => {
  if (!photoData) return;
  const key = localStorage.getItem(GEMINI_KEY);
  if (!key) { $("key-btn").click(); return; }
  const btn = $("ai-btn");
  btn.disabled = true; btn.textContent = "🤖 Analysing…";
  try {
    const base64 = photoData.split(",")[1];
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
      { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [
          { text: `You are classifying a civic issue photo from Nagpur, India. Reply with ONLY JSON: {"type":"one of Pothole|Garbage|Streetlight|Water|Road|Drainage|Traffic|Other","severity":1-5,"description":"one or two factual sentences about the issue and its risk"}` },
          { inline_data: { mime_type: "image/jpeg", data: base64 } },
        ] }] }) });
    if (!res.ok) throw new Error("API error " + res.status);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    if (TYPES[parsed.type]) $("type").value = parsed.type;
    if (parsed.severity >= 1 && parsed.severity <= 5) {
      $("severity").value = parsed.severity;
      $("sev-label").textContent = SEV[parsed.severity];
    }
    if (parsed.description) $("desc").value = parsed.description;
    btn.textContent = "✅ Classified — review & submit";
  } catch (err) {
    alert("AI classification failed (" + err.message + "). You can fill the form manually.");
    btn.textContent = "🤖 Classify with AI";
  } finally { btn.disabled = false; }
});

/* ---------- Form ---------- */
$("severity").addEventListener("input", (e) => { $("sev-label").textContent = SEV[e.target.value]; });

$("submit").addEventListener("click", () => {
  const area = $("area").value.trim();
  const desc = $("desc").value.trim();
  if (!area) return alert("Please add the area / landmark.");
  if (!desc) return alert("Please add a short description.");
  reports.unshift({
    id: "r" + Date.now(),
    type: $("type").value, area, desc,
    severity: Number($("severity").value),
    name: $("name").value.trim() || "Anonymous",
    lat: pin.lat, lng: pin.lng,
    status: "Open", photo: photoData, createdAt: Date.now(),
  });
  try { save(reports); }
  catch (e) { // storage full (photos) — save without photo
    reports[0].photo = null; save(reports);
    alert("Report saved (photo dropped — browser storage was full).");
  }
  photoData = null;
  $("preview").hidden = true; $("drop-text").hidden = false;
  $("ai-btn").disabled = true; $("ai-btn").textContent = "🤖 Classify with AI";
  $("area").value = ""; $("desc").value = "";
  render();
  document.querySelector("#reports").scrollIntoView({ behavior: "smooth" });
});

/* ---------- Rendering ---------- */
function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function sevClass(s) { return s >= 4 ? "sev-high" : s === 3 ? "sev-med" : "sev-low"; }

function render() {
  const open = reports.filter((r) => r.status === "Open").length;
  const resolved = reports.length - open;
  const critical = reports.filter((r) => r.status === "Open" && r.severity >= 4).length;
  $("stats").innerHTML = [
    [reports.length, "Total reports"], [open, "Open"],
    [critical, "High severity"], [resolved, "Resolved"],
  ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");

  const cats = ["All", ...Object.keys(TYPES)];
  $("filters").innerHTML = cats.map((c) =>
    `<button class="chip ${filter === c ? "active" : ""}" data-filter="${c}">${c === "All" ? "🌐 All" : TYPES[c] + " " + c}</button>`).join("");
  document.querySelectorAll("[data-filter]").forEach((b) =>
    b.addEventListener("click", () => { filter = b.dataset.filter; render(); }));

  const visible = reports.filter((r) => filter === "All" || r.type === filter);
  $("report-count").textContent = `(${visible.length})`;
  $("reports").innerHTML = visible.length ? visible.map((r) => `
    <article class="report">
      ${r.photo ? `<img src="${r.photo}" alt="Issue photo" />` : `<div class="thumb">${TYPES[r.type] || "📌"}</div>`}
      <div>
        <h3>${TYPES[r.type] || "📌"} ${escapeHtml(r.type)} — ${escapeHtml(r.area)}</h3>
        <span class="pill ${sevClass(r.severity)}">${SEV[r.severity]} severity</span>
        <span class="pill ${r.status === "Resolved" ? "status-resolved" : "status-open"}">${r.status}</span>
        <p>${escapeHtml(r.desc)}</p>
        <p>By ${escapeHtml(r.name)} · ${new Date(r.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · ${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}</p>
        <div class="actions">
          <button data-act="complaint" data-id="${r.id}">📨 Generate complaint</button>
          <button data-act="toggle" data-id="${r.id}">${r.status === "Open" ? "✅ Mark resolved" : "↩️ Reopen"}</button>
          <button data-act="delete" data-id="${r.id}">🗑️ Delete</button>
        </div>
      </div>
    </article>`).join("")
    : `<div class="empty">No reports in this category yet. Be the first to report one! 📸</div>`;

  document.querySelectorAll("[data-act]").forEach((b) =>
    b.addEventListener("click", () => act(b.dataset.act, b.dataset.id)));
  renderMarkers();
}

function act(action, id) {
  const r = reports.find((x) => x.id === id);
  if (!r) return;
  if (action === "delete") {
    if (!confirm("Delete this report?")) return;
    reports = reports.filter((x) => x.id !== id);
  } else if (action === "toggle") {
    r.status = r.status === "Open" ? "Resolved" : "Open";
  } else if (action === "complaint") {
    $("complaint-text").value = complaint(r);
    $("complaint-modal").hidden = false;
    return;
  }
  save(reports); render();
}

function complaint(r) {
  const date = new Date(r.createdAt).toLocaleDateString("en-IN",
    { day: "numeric", month: "long", year: "numeric" });
  return `To,
The Municipal Commissioner,
Nagpur Municipal Corporation, Nagpur

Subject: Complaint regarding ${r.type.toLowerCase()} issue at ${r.area}

Respected Sir/Madam,

I wish to bring to your notice a civic issue in our area:

• Issue: ${r.type}
• Location: ${r.area}, Nagpur (Coordinates: ${r.lat.toFixed(5)}, ${r.lng.toFixed(5)})
• Severity: ${SEV[r.severity]} (${r.severity}/5)
• Reported on: ${date}

${r.desc}

This is causing inconvenience and risk to residents and commuters. I request you to kindly look into the matter and take necessary action at the earliest.

Thanking you.

Yours faithfully,
${r.name}
(Reported via Nagpur Civic Reporter)`;
}

$("copy-btn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("complaint-text").value);
    $("copy-btn").textContent = "✅ Copied!";
    setTimeout(() => { $("copy-btn").textContent = "Copy complaint"; }, 1800);
  } catch (e) { $("complaint-text").select(); document.execCommand("copy"); }
});
$("close-modal").addEventListener("click", () => { $("complaint-modal").hidden = true; });

render();
