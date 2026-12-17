"use strict";
/* Nagpur Civic Reporter — Main UI Controller
   Photo compression, optional Gemini AI classification, Leaflet map,
   EN/HI/MR i18n, Supabase/Local backend, citizen auth, upvoting, and before/after proof. */

(function () {
  const NAGPUR = [21.1458, 79.0882];
  const TYPES = {
    Pothole: "🕳️",
    Garbage: "🗑️",
    Streetlight: "💡",
    Water: "💧",
    Road: "🚧",
    Drainage: "🌊",
    Traffic: "🚦",
    Other: "📌",
  };
  const GEMINI_KEY = "nagpur-civic-gemini-key";
  const $ = (id) => document.getElementById(id);
  const { t, tType, tSev, setLang, formatComplaint } = window.CivicI18n;
  const Backend = window.CivicBackend;

  let reports = [];
  let photoData = null;
  let afterPhotoData = null;
  let resolvingReportId = null;
  let pin = { lat: NAGPUR[0], lng: NAGPUR[1] };
  let pinTouched = false;
  let catFilter = "All";
  let statusFilter = "All";
  let sortBy = "newest";
  let authMode = "signin";
  let toastTimer = null;

  /* ---------- Utilities ---------- */
  function escapeHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function safeImageSrc(url) {
    if (!url || typeof url !== "string") return "";
    if (/^(data:image\/(jpeg|png|webp|gif);base64,|https?:\/\/)/i.test(url)) return url;
    return "";
  }

  function showToast(msg) {
    const toast = $("toast");
    toast.textContent = msg;
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
  }

  /* Light-dismiss fallback for <dialog closedby="any"> on browsers without closedBy */
  function installDialogLightDismissFallback() {
    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    document.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
      let pressedOutside = false;
      dialog.addEventListener("pointerdown", (e) => { pressedOutside = isOutside(e, dialog); });
      dialog.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e, dialog)) dialog.close();
      });
    });
  }

  /* Accessible post-interaction validation syncing aria-invalid & aria-describedby */
  function setupAccessibleValidation(form) {
    const linkError = (el, shown) => {
      const errId = el.dataset.error;
      if (!errId) return;
      const ids = (el.getAttribute("aria-describedby") || "").split(/\s+/).filter((id) => id && id !== errId);
      if (shown) ids.push(errId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };
    const sync = (el, forceInvalid = false) => {
      if (!el.matches?.("input, select, textarea") || !el.required) return;
      const invalid = forceInvalid ? !el.validity.valid : (el.matches(":user-invalid") || (el.classList.contains("user-invalid-fallback") && !el.validity.valid));
      el.classList.toggle("user-invalid-fallback", invalid);
      el.setAttribute("aria-invalid", invalid ? "true" : "false");
      linkError(el, invalid);
    };
    form.querySelectorAll("input, select, textarea").forEach((el) => {
      if (el.required) el.setAttribute("aria-invalid", "false");
    });
    form.addEventListener("blur", (e) => sync(e.target, !e.target.validity?.valid && e.target.value !== undefined), true);
    form.addEventListener("input", (e) => {
      if (e.target.getAttribute("aria-invalid") === "true" || e.target.validity?.valid) sync(e.target, false);
    });
    return {
      validateAll() {
        let firstInvalid = null;
        form.querySelectorAll("input, select, textarea").forEach((el) => {
          if (!el.required) return;
          if (!el.value.trim()) el.value = "";
          if (!el.checkValidity()) {
            sync(el, true);
            if (!firstInvalid) firstInvalid = el;
          } else {
            sync(el, false);
          }
        });
        if (firstInvalid) firstInvalid.focus();
        return !firstInvalid;
      },
      reset() {
        form.querySelectorAll("input, select, textarea").forEach((el) => {
          el.classList.remove("user-invalid-fallback");
          if (el.required) el.setAttribute("aria-invalid", "false");
          linkError(el, false);
        });
      },
    };
  }

  /* Reusable image compression helper (before & after photos) */
  function compressImageFile(file, onDone) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 900;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        onDone(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function wireDropZone(dropEl, inputEl, onDataUrl) {
    inputEl.addEventListener("change", () => compressImageFile(inputEl.files[0], onDataUrl));
    ["dragover", "dragleave", "drop"].forEach((ev) => {
      dropEl.addEventListener(ev, (e) => {
        e.preventDefault();
        dropEl.classList.toggle("over", ev === "dragover");
        if (ev === "drop") compressImageFile(e.dataTransfer.files[0], onDataUrl);
      });
    });
  }

  /* ---------- Map ---------- */
  const map = L.map("map").setView(NAGPUR, 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors",
    maxZoom: 19,
  }).addTo(map);

  const pinMarker = L.marker(pin, { draggable: true }).addTo(map).bindPopup(t("mapPinPopup"));
  pinMarker.on("dragend", () => {
    const p = pinMarker.getLatLng();
    pin = { lat: p.lat, lng: p.lng };
    pinTouched = true;
    updateLocText();
  });
  map.on("click", (e) => {
    pin = { lat: e.latlng.lat, lng: e.latlng.lng };
    pinMarker.setLatLng(pin);
    pinTouched = true;
    updateLocText();
  });

  function updateLocText() {
    $("loc-text").textContent = pinTouched
      ? t("locUpdated", { lat: pin.lat.toFixed(5), lng: pin.lng.toFixed(5) })
      : t("locDefault");
  }

  let markersById = new Map();
  function renderMarkers(visibleReports) {
    markersById.forEach((m) => m.remove());
    markersById = new Map();
    visibleReports.forEach((r) => {
      const m = L.circleMarker([r.lat, r.lng], {
        radius: 9,
        color: r.status === "Resolved" ? "#22c55e" : r.severity >= 4 ? "#ef4444" : "#f59e0b",
        fillOpacity: 0.78,
      })
        .addTo(map)
        .bindPopup(
          `<b>${TYPES[r.type] || "📌"} ${escapeHtml(tType(r.type))}</b><br>` +
          `${escapeHtml(r.area)}<br>` +
          `${escapeHtml(tSev(r.severity))} · ${escapeHtml(t(r.status === "Resolved" ? "statusResolved" : "statusOpen"))} · 👍 ${r.upvotesCount || 0}`
        );
      markersById.set(r.id, m);
    });
  }

  /* ---------- Photos (Before & After) ---------- */
  function setBeforePhoto(dataUrl) {
    photoData = dataUrl;
    $("preview").src = dataUrl || "";
    $("preview").hidden = !dataUrl;
    $("drop-text").hidden = Boolean(dataUrl);
    $("remove-photo-btn").hidden = !dataUrl;
    $("ai-btn").disabled = !dataUrl;
    if (!dataUrl) {
      $("photo").value = "";
      $("ai-btn").textContent = t("aiBtn");
    }
  }

  function setAfterPhoto(dataUrl) {
    afterPhotoData = dataUrl;
    $("after-preview").src = dataUrl || "";
    $("after-preview").hidden = !dataUrl;
    $("after-drop-text").hidden = Boolean(dataUrl);
    if (!dataUrl) $("after-photo").value = "";
  }

  wireDropZone($("drop"), $("photo"), setBeforePhoto);
  wireDropZone($("after-drop"), $("after-photo"), setAfterPhoto);
  $("remove-photo-btn").addEventListener("click", () => setBeforePhoto(null));

  /* ---------- Location ---------- */
  $("loc-btn").addEventListener("click", () => {
    if (!navigator.geolocation) return showToast(t("toastGeoUnsupported"));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        pin = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        pinMarker.setLatLng(pin);
        map.setView(pin, 15);
        pinTouched = true;
        updateLocText();
      },
      () => showToast(t("toastGeoError")),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });

  /* ---------- Gemini AI Key & Classification ---------- */
  $("key-btn").addEventListener("click", () => {
    $("gemini-key-input").value = localStorage.getItem(GEMINI_KEY) || "";
    $("gemini-modal").showModal();
  });
  $("close-gemini-modal").addEventListener("click", () => $("gemini-modal").close());
  $("gemini-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const key = $("gemini-key-input").value.trim();
    if (key) {
      localStorage.setItem(GEMINI_KEY, key);
      showToast(t("toastKeySaved"));
    } else {
      localStorage.removeItem(GEMINI_KEY);
      showToast(t("toastKeyRemoved"));
    }
    $("gemini-modal").close();
  });
  $("remove-gemini-key-btn").addEventListener("click", () => {
    localStorage.removeItem(GEMINI_KEY);
    $("gemini-key-input").value = "";
    $("gemini-modal").close();
    showToast(t("toastKeyRemoved"));
  });

  $("ai-btn").addEventListener("click", async () => {
    if (!photoData) return;
    const key = localStorage.getItem(GEMINI_KEY);
    if (!key) { $("key-btn").click(); return; }
    const btn = $("ai-btn");
    btn.disabled = true;
    btn.textContent = t("aiBusy");
    try {
      const base64 = photoData.split(",")[1];
      const langHint = window.CivicI18n.lang === "hi"
        ? "Write the description in Hindi (Devanagari)."
        : window.CivicI18n.lang === "mr"
          ? "Write the description in Marathi (Devanagari)."
          : "Write the description in English.";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(key)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{
              parts: [
                {
                  text: `You are classifying a civic issue photo from Nagpur, India. ${langHint} Reply with ONLY JSON: {"type":"one of Pothole|Garbage|Streetlight|Water|Road|Drainage|Traffic|Other","severity":1-5,"description":"one or two factual sentences about the issue and its risk"}`,
                },
                { inline_data: { mime_type: "image/jpeg", data: base64 } },
              ],
            }],
          }),
        }
      );
      if (!res.ok) throw new Error("API error " + res.status);
      const data = await res.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
      const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
      if (TYPES[parsed.type]) $("type").value = parsed.type;
      if (parsed.severity >= 1 && parsed.severity <= 5) {
        $("severity").value = parsed.severity;
        $("sev-label").textContent = tSev(Number(parsed.severity));
      }
      if (parsed.description) $("desc").value = parsed.description;
      btn.textContent = t("aiDone");
    } catch (err) {
      showToast(t("toastAiError", { msg: err.message }));
      btn.textContent = t("aiBtn");
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Auth & Backend Settings ---------- */
  function renderAuthAndMode() {
    const isLive = Backend.isLive;
    const modePill = $("mode-pill");
    modePill.textContent = t(isLive ? "modeSupabase" : "modeLocal");
    modePill.classList.toggle("live", isLive);
    $("storage-hint").textContent = t(isLive ? "storageHintLive" : "storageHintLocal");

    const user = Backend.user;
    const bar = $("auth-bar");
    if (user) {
      bar.innerHTML =
        `<span class="user-pill">${escapeHtml(t("signedInAs", { name: user.name }))}</span>` +
        `<button type="button" class="mini-btn" id="signout-btn">${escapeHtml(t("signOutBtn"))}</button>`;
      $("signout-btn").addEventListener("click", async () => {
        await Backend.signOut();
        showToast(t("toastSignedOut"));
        await reloadReports();
      });
      if (!$("name").value.trim()) $("name").value = user.name;
    } else {
      bar.innerHTML = `<button type="button" class="mini-btn accent" id="open-auth-btn">${escapeHtml(t("signInBtn"))}</button>`;
      $("open-auth-btn").addEventListener("click", openAuthModal);
    }
  }

  function openAuthModal() {
    const isLive = Backend.isLive;
    $("auth-supabase-panel").hidden = !isLive;
    $("auth-local-panel").hidden = isLive;
    $("auth-feedback").textContent = "";
    $("auth-feedback").classList.remove("ok");
    if (!isLive) {
      $("local-display-name").value = Backend.user?.name || $("name").value.trim() || "";
    }
    updateAuthModalTabs();
    $("auth-modal").showModal();
  }

  function updateAuthModalTabs() {
    const isSignUp = authMode === "signup";
    $("tab-signin").classList.toggle("active", !isSignUp);
    $("tab-signup").classList.toggle("active", isSignUp);
    $("tab-signin").setAttribute("aria-selected", String(!isSignUp));
    $("tab-signup").setAttribute("aria-selected", String(isSignUp));
    $("auth-name-wrap").hidden = !isSignUp;
    $("auth-password").autocomplete = isSignUp ? "new-password" : "current-password";
    $("auth-submit-btn").textContent = t(isSignUp ? "authSubmitSignUp" : "authSubmitSignIn");
    $("auth-modal-title").textContent = t(isSignUp ? "authTitleSignUp" : "authTitleSignIn");
  }

  $("tab-signin").addEventListener("click", () => { authMode = "signin"; updateAuthModalTabs(); });
  $("tab-signup").addEventListener("click", () => { authMode = "signup"; updateAuthModalTabs(); });
  $("close-auth-modal").addEventListener("click", () => $("auth-modal").close());
  $("close-local-auth-modal").addEventListener("click", () => $("auth-modal").close());

  $("auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = $("auth-email").value.trim();
    const password = $("auth-password").value;
    const displayName = $("auth-name").value.trim();
    const fb = $("auth-feedback");
    fb.classList.remove("ok");
    if (!email || password.length < 6) {
      fb.textContent = t("authInvalid");
      return;
    }
    $("auth-submit-btn").disabled = true;
    try {
      if (authMode === "signup") {
        const res = await Backend.signUpWithEmail(email, password, displayName);
        if (res.needsConfirmation) {
          fb.classList.add("ok");
          fb.textContent = t("authSignedUpNotice");
        } else {
          $("auth-modal").close();
          showToast(t("toastSignedIn", { name: res.user?.name || email }));
          await reloadReports();
        }
      } else {
        const user = await Backend.signInWithEmail(email, password);
        $("auth-modal").close();
        showToast(t("toastSignedIn", { name: user?.name || email }));
        await reloadReports();
      }
    } catch (err) {
      fb.textContent = err.message;
    } finally {
      $("auth-submit-btn").disabled = false;
    }
  });

  $("local-auth-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("local-display-name").value.trim();
    if (!name) return;
    const user = Backend.signInLocal(name);
    $("auth-modal").close();
    showToast(t("toastSignedIn", { name: user.name }));
    await reloadReports();
  });

  $("backend-btn").addEventListener("click", () => {
    const cfg = Backend.getConfig();
    $("sb-url").value = cfg.supabaseUrl || "";
    $("sb-key").value = cfg.supabaseAnonKey || "";
    $("backend-modal").showModal();
  });
  $("close-backend-modal").addEventListener("click", () => $("backend-modal").close());
  $("backend-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    Backend.saveSupabaseConfig($("sb-url").value.trim(), $("sb-key").value.trim());
    $("backend-modal").close();
    await Backend.init(onAuthStateChanged);
    showToast(t("toastBackendSaved"));
    await reloadReports();
  });
  $("clear-backend-btn").addEventListener("click", async () => {
    Backend.saveSupabaseConfig("", "");
    $("backend-modal").close();
    await Backend.init(onAuthStateChanged);
    showToast(t("toastBackendLocal"));
    await reloadReports();
  });

  /* ---------- Report Form Submission ---------- */
  const reportFormValidator = setupAccessibleValidation($("report-form"));
  $("severity").addEventListener("input", (e) => {
    $("sev-label").textContent = tSev(Number(e.target.value));
  });

  $("report-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!reportFormValidator.validateAll()) return;
    if (Backend.isLive && !Backend.user) {
      showToast(t("needSignInToSubmit"));
      openAuthModal();
      return;
    }
    const submitBtn = $("submit");
    submitBtn.disabled = true;
    submitBtn.textContent = t("submittingBtn");
    try {
      const res = await Backend.createReport({
        type: $("type").value,
        area: $("area").value.trim(),
        desc: $("desc").value.trim(),
        severity: Number($("severity").value),
        name: $("name").value.trim() || Backend.user?.name || "Anonymous",
        lat: pin.lat,
        lng: pin.lng,
        photo: photoData,
      });
      setBeforePhoto(null);
      $("area").value = "";
      $("desc").value = "";
      reportFormValidator.reset();
      await reloadReports();
      showToast(t(res.droppedPhoto ? "toastSavedNoPhoto" : "toastSaved"));
      $("reports").scrollIntoView({ behavior: "smooth" });
    } catch (err) {
      showToast(err.message === "AUTH_REQUIRED" ? t("toastAuthRequired") : err.message);
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = t("submitBtn");
    }
  });

  /* ---------- Feed Rendering & Actions ---------- */
  function getVisibleReports() {
    const filtered = reports.filter((r) => {
      const catOk = catFilter === "All" || r.type === catFilter;
      const statusOk = statusFilter === "All" || r.status === statusFilter;
      return catOk && statusOk;
    });
    return filtered.sort((a, b) => {
      if (sortBy === "upvotes") return (b.upvotesCount || 0) - (a.upvotesCount || 0) || b.createdAt - a.createdAt;
      if (sortBy === "severity") return b.severity - a.severity || (b.upvotesCount || 0) - (a.upvotesCount || 0);
      return b.createdAt - a.createdAt;
    });
  }

  function renderMedia(r) {
    const before = safeImageSrc(r.photo);
    const after = safeImageSrc(r.afterPhoto);
    if (!before && !after) {
      return `<div class="thumb">${TYPES[r.type] || "📌"}</div>`;
    }
    const pairClass = before && after ? " pair" : "";
    return `
      <div class="report-media${pairClass}">
        ${before ? `
          <button type="button" class="media-tile" data-act="zoom" data-id="${escapeHtml(r.id)}" aria-label="${escapeHtml(t("beforeLabel"))}">
            <img src="${before}" alt="${escapeHtml(t("beforeLabel"))}" loading="lazy" />
            ${after ? `<span class="media-tag">${escapeHtml(t("beforeLabel"))}</span>` : ""}
          </button>` : ""}
        ${after ? `
          <button type="button" class="media-tile" data-act="zoom" data-id="${escapeHtml(r.id)}" aria-label="${escapeHtml(t("afterLabel"))}">
            <img src="${after}" alt="${escapeHtml(t("afterLabel"))}" loading="lazy" />
            <span class="media-tag after">${escapeHtml(t("afterLabel"))}</span>
          </button>` : ""}
      </div>`;
  }

  function render() {
    const open = reports.filter((r) => r.status === "Open").length;
    const resolved = reports.length - open;
    const critical = reports.filter((r) => r.status === "Open" && r.severity >= 4).length;
    const totalUpvotes = reports.reduce((sum, r) => sum + (r.upvotesCount || 0), 0);

    $("stats").innerHTML = [
      [reports.length, t("statTotal")],
      [open, t("statOpen")],
      [critical, t("statHigh")],
      [resolved, t("statResolved")],
      [totalUpvotes, t("statUpvotes")],
    ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${escapeHtml(l)}</span></div>`).join("");

    const cats = ["All", ...Object.keys(TYPES)];
    $("filters").innerHTML = cats.map((c) => {
      const label = c === "All" ? t("filterAll") : `${TYPES[c]} ${tType(c)}`;
      return `<button type="button" class="chip ${catFilter === c ? "active" : ""}" data-filter="${c}">${escapeHtml(label)}</button>`;
    }).join("");
    document.querySelectorAll("[data-filter]").forEach((b) =>
      b.addEventListener("click", () => { catFilter = b.dataset.filter; render(); }));

    const visible = getVisibleReports();
    $("report-count").textContent = `(${visible.length})`;
    const locale = window.CivicI18n.locale;

    $("reports").innerHTML = visible.length
      ? visible.map((r) => {
          const sevClass = r.severity >= 4 ? "sev-high" : r.severity === 3 ? "sev-med" : "sev-low";
          const statusLabel = t(r.status === "Resolved" ? "statusResolved" : "statusOpen");
          const createdDate = new Date(r.createdAt).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
          const resolvedDate = r.resolvedAt
            ? new Date(r.resolvedAt).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })
            : "";
          const canDelete = !Backend.isLive || (Backend.user && r.userId === Backend.user.id);

          return `
            <article class="report">
              ${renderMedia(r)}
              <div class="report-body">
                <h3>${TYPES[r.type] || "📌"} ${escapeHtml(tType(r.type))} — ${escapeHtml(r.area)}</h3>
                <span class="pill ${sevClass}">${escapeHtml(t("sevSuffix", { label: tSev(r.severity) }))}</span>
                <span class="pill ${r.status === "Resolved" ? "status-resolved" : "status-open"}">${escapeHtml(statusLabel)}</span>
                <p>${escapeHtml(r.desc)}</p>
                <p>${escapeHtml(t("byAuthor", { name: r.name }))} · ${escapeHtml(createdDate)} · ${r.lat.toFixed(4)}, ${r.lng.toFixed(4)}</p>
                ${r.status === "Resolved" && (r.resolutionNote || resolvedDate) ? `
                  <div class="resolution-box">
                    ${r.resolutionNote ? `<strong>${escapeHtml(t("resolvedNotePrefix"))}</strong> ${escapeHtml(r.resolutionNote)}` : ""}
                    ${r.resolutionNote && resolvedDate ? " · " : ""}
                    ${resolvedDate ? escapeHtml(t("resolvedOn", { date: resolvedDate })) : ""}
                  </div>` : ""}
                <div class="actions">
                  <button type="button" class="upvote-btn" data-act="upvote" data-id="${escapeHtml(r.id)}" aria-pressed="${r.userUpvoted ? "true" : "false"}" title="${escapeHtml(t("upvoteTitle"))}">
                    ${escapeHtml(t("upvoteBtn"))} · ${r.upvotesCount || 0}
                  </button>
                  <button type="button" data-act="locate" data-id="${escapeHtml(r.id)}">${escapeHtml(t("locateBtn"))}</button>
                  <button type="button" data-act="complaint" data-id="${escapeHtml(r.id)}">${escapeHtml(t("complaintBtn"))}</button>
                  <button type="button" data-act="toggle" data-id="${escapeHtml(r.id)}">${escapeHtml(r.status === "Open" ? t("resolveBtn") : t("reopenBtn"))}</button>
                  ${canDelete ? `<button type="button" data-act="delete" data-id="${escapeHtml(r.id)}">${escapeHtml(t("deleteBtn"))}</button>` : ""}
                </div>
              </div>
            </article>`;
        }).join("")
      : `<div class="empty">${escapeHtml(t("emptyReports"))}</div>`;

    document.querySelectorAll("[data-act]").forEach((b) =>
      b.addEventListener("click", () => handleReportAction(b.dataset.act, b.dataset.id)));
    renderMarkers(visible);
  }

  async function handleReportAction(action, id) {
    const r = reports.find((x) => x.id === id);
    if (!r) return;

    if (action === "locate") {
      map.setView([r.lat, r.lng], 16, { animate: true });
      const marker = markersById.get(r.id);
      if (marker) marker.openPopup();
      $("map").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (action === "zoom") {
      const before = safeImageSrc(r.photo);
      const after = safeImageSrc(r.afterPhoto);
      $("lightbox-body").innerHTML = `
        <div class="lightbox-grid">
          ${before ? `<figure class="lightbox-figure"><img src="${before}" alt="${escapeHtml(t("beforeLabel"))}" /><figcaption>${escapeHtml(t("beforeLabel"))}</figcaption></figure>` : ""}
          ${after ? `<figure class="lightbox-figure"><img src="${after}" alt="${escapeHtml(t("afterLabel"))}" /><figcaption>${escapeHtml(t("afterLabel"))}</figcaption></figure>` : ""}
        </div>`;
      $("lightbox-modal").showModal();
      return;
    }

    if (action === "complaint") {
      $("complaint-text").value = formatComplaint(r);
      $("complaint-modal").showModal();
      return;
    }

    if (action === "upvote") {
      try {
        await Backend.toggleUpvote(r.id, r.userUpvoted);
        await reloadReports();
      } catch (err) {
        if (err.message === "AUTH_REQUIRED") {
          showToast(t("toastAuthRequired"));
          openAuthModal();
        } else {
          showToast(err.message);
        }
      }
      return;
    }

    if (action === "toggle") {
      if (Backend.isLive && !Backend.user) {
        showToast(t("toastAuthRequired"));
        openAuthModal();
        return;
      }
      if (r.status === "Open") {
        resolvingReportId = r.id;
        setAfterPhoto(null);
        $("resolution-note").value = "";
        $("resolve-modal").showModal();
      } else {
        if (!confirm(t("confirmReopen"))) return;
        try {
          await Backend.reopenReport(r.id);
          await reloadReports();
          showToast(t("toastReopened"));
        } catch (err) {
          showToast(err.message);
        }
      }
      return;
    }

    if (action === "delete") {
      if (!confirm(t("confirmDelete"))) return;
      try {
        await Backend.deleteReport(r.id);
        await reloadReports();
        showToast(t("toastDeleted"));
      } catch (err) {
        showToast(err.message);
      }
    }
  }

  /* ---------- Resolve Modal (Before / After Photo) ---------- */
  $("close-resolve-modal").addEventListener("click", () => $("resolve-modal").close());
  $("resolve-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!resolvingReportId) return;
    const btn = $("resolve-confirm-btn");
    btn.disabled = true;
    try {
      await Backend.resolveReport(resolvingReportId, {
        afterPhoto: afterPhotoData,
        resolutionNote: $("resolution-note").value,
      });
      $("resolve-modal").close();
      resolvingReportId = null;
      await reloadReports();
      showToast(t("toastResolved"));
    } catch (err) {
      showToast(err.message === "AUTH_REQUIRED" ? t("toastAuthRequired") : err.message);
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Complaint & Lightbox Modals ---------- */
  $("copy-btn").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("complaint-text").value);
    } catch (_) {
      $("complaint-text").select();
      document.execCommand("copy");
    }
    $("copy-btn").textContent = t("copiedComplaint");
    setTimeout(() => { $("copy-btn").textContent = t("copyComplaint"); }, 1800);
  });
  $("close-modal").addEventListener("click", () => $("complaint-modal").close());
  $("close-lightbox-modal").addEventListener("click", () => $("lightbox-modal").close());

  /* ---------- Feed Filter / Sort / Language Listeners ---------- */
  $("status-filter").addEventListener("change", (e) => { statusFilter = e.target.value; render(); });
  $("sort-by").addEventListener("change", (e) => { sortBy = e.target.value; render(); });
  $("refresh-btn").addEventListener("click", () => reloadReports());

  document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setLang(btn.dataset.langBtn);
      $("sev-label").textContent = tSev(Number($("severity").value));
      pinMarker.setPopupContent(t("mapPinPopup"));
      updateLocText();
      renderAuthAndMode();
      render();
    });
  });

  async function reloadReports() {
    try {
      reports = await Backend.fetchReports();
    } catch (err) {
      showToast(err.message);
    }
    render();
  }

  function onAuthStateChanged() {
    renderAuthAndMode();
    reloadReports();
  }

  /* ---------- Boot ---------- */
  installDialogLightDismissFallback();
  setLang(window.CivicI18n.lang);
  $("sev-label").textContent = tSev(Number($("severity").value));
  updateLocText();
  Backend.init(onAuthStateChanged).then(() => {
    renderAuthAndMode();
    reloadReports();
  });
})();
