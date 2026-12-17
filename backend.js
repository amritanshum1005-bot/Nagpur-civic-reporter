"use strict";
/* Unified Backend Adapter for Nagpur Civic Reporter.
   Uses Supabase (Postgres + Auth + Storage) when configured, and falls back
   seamlessly to Local Demo Mode (localStorage) when not configured. */

(function () {
  const STORE_KEY = "nagpur-civic-reports-v1";
  const SB_CONFIG_KEY = "nagpur-civic-supabase-config";
  const LOCAL_USER_KEY = "nagpur-civic-local-user";
  const LOCAL_UPVOTES_KEY = "nagpur-civic-local-upvotes";

  const SEED_REPORTS = [
    {
      id: "seed1",
      userId: null,
      type: "Pothole",
      area: "Wardha Road, near Airport turn",
      severity: 4,
      desc: "Deep pothole in the middle lane. Two-wheelers swerve suddenly to avoid it, very risky at night.",
      name: "Sample Citizen",
      lat: 21.0922,
      lng: 79.0472,
      status: "Open",
      photo: null,
      afterPhoto: null,
      resolutionNote: "",
      resolvedAt: null,
      upvotesCount: 14,
      createdAt: Date.now() - 86400000 * 2,
    },
    {
      id: "seed2",
      userId: null,
      type: "Garbage",
      area: "Near Futala Lake, Dharampeth",
      severity: 3,
      desc: "Garbage pile near the lake walkway, not cleared for 3 days. Strong smell for morning walkers.",
      name: "Sample Citizen",
      lat: 21.1534,
      lng: 79.0451,
      status: "Open",
      photo: null,
      afterPhoto: null,
      resolutionNote: "",
      resolvedAt: null,
      upvotesCount: 9,
      createdAt: Date.now() - 86400000,
    },
    {
      id: "seed3",
      userId: null,
      type: "Streetlight",
      area: "Sitabuldi Main Road",
      severity: 2,
      desc: "Three consecutive streetlights not working. Stretch is fully dark after 8 pm.",
      name: "Sample Citizen",
      lat: 21.1463,
      lng: 79.0838,
      status: "Resolved",
      photo: null,
      afterPhoto: null,
      resolutionNote: "NMC electrical team replaced the fused LED fixtures and timer switch.",
      resolvedAt: Date.now() - 86400000,
      upvotesCount: 6,
      createdAt: Date.now() - 86400000 * 5,
    },
  ];

  let supabaseClient = null;
  let currentUser = null;
  let authListener = null;

  function getSavedSupabaseConfig() {
    const hardcoded = window.NAGPUR_CIVIC_CONFIG || {};
    if (hardcoded.supabaseUrl && hardcoded.supabaseAnonKey) {
      return {
        supabaseUrl: hardcoded.supabaseUrl.trim(),
        supabaseAnonKey: hardcoded.supabaseAnonKey.trim(),
        source: "config",
      };
    }
    try {
      const raw = localStorage.getItem(SB_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.supabaseUrl && parsed.supabaseAnonKey) {
          return {
            supabaseUrl: parsed.supabaseUrl.trim(),
            supabaseAnonKey: parsed.supabaseAnonKey.trim(),
            source: "storage",
          };
        }
      }
    } catch (_) { /* ignore */ }
    return { supabaseUrl: "", supabaseAnonKey: "", source: "none" };
  }

  function isSupabaseAvailable() {
    const cfg = getSavedSupabaseConfig();
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase?.createClient);
  }

  function initClient() {
    supabaseClient = null;
    if (!isSupabaseAvailable()) return null;
    const cfg = getSavedSupabaseConfig();
    supabaseClient = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    return supabaseClient;
  }

  function normalizeSupabaseUser(user) {
    if (!user) return null;
    const metaName = user.user_metadata?.display_name || user.user_metadata?.full_name;
    const emailName = user.email ? user.email.split("@")[0] : "Citizen";
    return {
      id: user.id,
      email: user.email || "",
      name: metaName || emailName,
      isLocal: false,
    };
  }

  function getLocalUser() {
    try {
      const raw = localStorage.getItem(LOCAL_USER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) { /* ignore */ }
    return null;
  }

  function normalizeRow(row, userUpvotesSet) {
    return {
      id: row.id,
      userId: row.user_id || null,
      type: row.type,
      area: row.area,
      desc: row.description,
      severity: Number(row.severity) || 3,
      name: row.author_name || "Anonymous",
      lat: Number(row.lat),
      lng: Number(row.lng),
      status: row.status === "Resolved" ? "Resolved" : "Open",
      photo: row.photo_url || null,
      afterPhoto: row.after_photo_url || null,
      resolutionNote: row.resolution_note || "",
      resolvedAt: row.resolved_at ? new Date(row.resolved_at).getTime() : null,
      upvotesCount: Number(row.upvotes_count) || 0,
      userUpvoted: userUpvotesSet.has(row.id),
      createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
    };
  }

  function loadLocalReports() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          return list.map((r) => ({
            afterPhoto: null,
            resolutionNote: "",
            resolvedAt: null,
            upvotesCount: 0,
            ...r,
          }));
        }
      }
    } catch (_) { /* ignore */ }
    const seeded = SEED_REPORTS.map((r) => ({ ...r }));
    localStorage.setItem(STORE_KEY, JSON.stringify(seeded));
    return seeded;
  }

  function saveLocalReports(list) {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
  }

  function loadLocalUpvotesMap() {
    try {
      const raw = localStorage.getItem(LOCAL_UPVOTES_KEY);
      if (raw) return JSON.parse(raw) || {};
    } catch (_) { /* ignore */ }
    return {};
  }

  function saveLocalUpvotesMap(map) {
    localStorage.setItem(LOCAL_UPVOTES_KEY, JSON.stringify(map));
  }

  function localVoterKey() {
    return currentUser?.id || "guest-browser";
  }

  async function dataUrlToBlob(dataUrl) {
    const res = await fetch(dataUrl);
    return res.blob();
  }

  async function uploadPhotoIfNeeded(dataUrl, folder) {
    if (!dataUrl) return null;
    if (!supabaseClient || !dataUrl.startsWith("data:")) return dataUrl;
    try {
      const blob = await dataUrlToBlob(dataUrl);
      const uid = currentUser?.id || "anon";
      const fileName = `${folder}/${uid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
      const { error } = await supabaseClient.storage
        .from("report-photos")
        .upload(fileName, blob, { contentType: "image/jpeg", upsert: false });
      if (error) throw error;
      const { data } = supabaseClient.storage.from("report-photos").getPublicUrl(fileName);
      return data?.publicUrl || dataUrl;
    } catch (err) {
      // Graceful fallback to compressed data URL if storage bucket isn't configured yet
      console.warn("Storage upload failed, storing compressed data URL fallback:", err.message);
      return dataUrl;
    }
  }

  async function init(onAuthChange) {
    authListener = onAuthChange || null;
    initClient();
    if (supabaseClient) {
      const { data } = await supabaseClient.auth.getSession();
      currentUser = normalizeSupabaseUser(data?.session?.user || null);
      supabaseClient.auth.onAuthStateChange((_event, session) => {
        currentUser = normalizeSupabaseUser(session?.user || null);
        if (authListener) authListener(currentUser);
      });
    } else {
      currentUser = getLocalUser();
    }
    if (authListener) authListener(currentUser);
    return currentUser;
  }

  async function signInWithEmail(email, password) {
    if (!supabaseClient) throw new Error("Supabase not connected");
    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) throw error;
    currentUser = normalizeSupabaseUser(data.user);
    if (authListener) authListener(currentUser);
    return currentUser;
  }

  async function signUpWithEmail(email, password, displayName) {
    if (!supabaseClient) throw new Error("Supabase not connected");
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName || email.split("@")[0] },
      },
    });
    if (error) throw error;
    if (data.session?.user) {
      currentUser = normalizeSupabaseUser(data.session.user);
      if (authListener) authListener(currentUser);
    }
    return { user: currentUser, needsConfirmation: !data.session };
  }

  function signInLocal(displayName) {
    const clean = (displayName || "").trim() || "Citizen";
    currentUser = {
      id: "local-" + clean.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      email: "",
      name: clean,
      isLocal: true,
    };
    localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(currentUser));
    if (authListener) authListener(currentUser);
    return currentUser;
  }

  async function signOut() {
    if (supabaseClient) {
      await supabaseClient.auth.signOut();
    } else {
      localStorage.removeItem(LOCAL_USER_KEY);
    }
    currentUser = null;
    if (authListener) authListener(null);
  }

  async function fetchReports() {
    if (supabaseClient) {
      const { data: rows, error } = await supabaseClient
        .from("reports")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;

      const upvotedIds = new Set();
      if (currentUser?.id) {
        const { data: votes } = await supabaseClient
          .from("report_upvotes")
          .select("report_id")
          .eq("user_id", currentUser.id);
        (votes || []).forEach((v) => upvotedIds.add(v.report_id));
      }
      return (rows || []).map((row) => normalizeRow(row, upvotedIds));
    }

    const list = loadLocalReports();
    const votesMap = loadLocalUpvotesMap();
    const voterVotes = new Set(votesMap[localVoterKey()] || []);
    return list.map((r) => ({ ...r, userUpvoted: voterVotes.has(r.id) }));
  }

  async function createReport(payload) {
    if (supabaseClient) {
      if (!currentUser?.id) throw new Error("AUTH_REQUIRED");
      const photoUrl = await uploadPhotoIfNeeded(payload.photo, "before");
      const id = "r" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
      const row = {
        id,
        user_id: currentUser.id,
        author_name: payload.name || currentUser.name || "Citizen",
        type: payload.type,
        area: payload.area,
        description: payload.desc,
        severity: payload.severity,
        lat: payload.lat,
        lng: payload.lng,
        status: "Open",
        photo_url: photoUrl,
      };
      const { data, error } = await supabaseClient
        .from("reports")
        .insert(row)
        .select()
        .single();
      if (error) throw error;
      return { report: normalizeRow(data, new Set()), droppedPhoto: false };
    }

    const list = loadLocalReports();
    const newReport = {
      id: "r" + Date.now(),
      userId: currentUser?.id || null,
      type: payload.type,
      area: payload.area,
      desc: payload.desc,
      severity: payload.severity,
      name: payload.name || currentUser?.name || "Anonymous",
      lat: payload.lat,
      lng: payload.lng,
      status: "Open",
      photo: payload.photo || null,
      afterPhoto: null,
      resolutionNote: "",
      resolvedAt: null,
      upvotesCount: 0,
      userUpvoted: false,
      createdAt: Date.now(),
    };
    list.unshift(newReport);
    let droppedPhoto = false;
    try {
      saveLocalReports(list);
    } catch (_) {
      list[0].photo = null;
      droppedPhoto = true;
      saveLocalReports(list);
    }
    return { report: list[0], droppedPhoto };
  }

  async function toggleUpvote(reportId, currentlyUpvoted) {
    if (supabaseClient) {
      if (!currentUser?.id) throw new Error("AUTH_REQUIRED");
      if (currentlyUpvoted) {
        const { error } = await supabaseClient
          .from("report_upvotes")
          .delete()
          .eq("report_id", reportId)
          .eq("user_id", currentUser.id);
        if (error) throw error;
      } else {
        const { error } = await supabaseClient
          .from("report_upvotes")
          .insert({ report_id: reportId, user_id: currentUser.id });
        if (error) throw error;
      }
      return !currentlyUpvoted;
    }

    const list = loadLocalReports();
    const report = list.find((r) => r.id === reportId);
    if (!report) return false;
    const votesMap = loadLocalUpvotesMap();
    const key = localVoterKey();
    const set = new Set(votesMap[key] || []);
    if (set.has(reportId)) {
      set.delete(reportId);
      report.upvotesCount = Math.max(0, (report.upvotesCount || 0) - 1);
    } else {
      set.add(reportId);
      report.upvotesCount = (report.upvotesCount || 0) + 1;
    }
    votesMap[key] = Array.from(set);
    saveLocalUpvotesMap(votesMap);
    saveLocalReports(list);
    return set.has(reportId);
  }

  async function resolveReport(reportId, { afterPhoto, resolutionNote }) {
    if (supabaseClient) {
      if (!currentUser?.id) throw new Error("AUTH_REQUIRED");
      const afterPhotoUrl = await uploadPhotoIfNeeded(afterPhoto, "after");
      const { error } = await supabaseClient
        .from("reports")
        .update({
          status: "Resolved",
          after_photo_url: afterPhotoUrl,
          resolution_note: (resolutionNote || "").trim() || null,
          resolved_by: currentUser.id,
          resolved_at: new Date().toISOString(),
        })
        .eq("id", reportId);
      if (error) throw error;
      return;
    }

    const list = loadLocalReports();
    const report = list.find((r) => r.id === reportId);
    if (!report) return;
    report.status = "Resolved";
    report.afterPhoto = afterPhoto || null;
    report.resolutionNote = (resolutionNote || "").trim();
    report.resolvedAt = Date.now();
    try {
      saveLocalReports(list);
    } catch (_) {
      report.afterPhoto = null;
      saveLocalReports(list);
    }
  }

  async function reopenReport(reportId) {
    if (supabaseClient) {
      if (!currentUser?.id) throw new Error("AUTH_REQUIRED");
      const { error } = await supabaseClient
        .from("reports")
        .update({ status: "Open", resolved_at: null })
        .eq("id", reportId);
      if (error) throw error;
      return;
    }

    const list = loadLocalReports();
    const report = list.find((r) => r.id === reportId);
    if (!report) return;
    report.status = "Open";
    report.resolvedAt = null;
    saveLocalReports(list);
  }

  async function deleteReport(reportId) {
    if (supabaseClient) {
      if (!currentUser?.id) throw new Error("AUTH_REQUIRED");
      const { error } = await supabaseClient
        .from("reports")
        .delete()
        .eq("id", reportId);
      if (error) throw error;
      return;
    }

    const list = loadLocalReports().filter((r) => r.id !== reportId);
    saveLocalReports(list);
  }

  function saveSupabaseConfig(supabaseUrl, supabaseAnonKey) {
    if (!supabaseUrl || !supabaseAnonKey) {
      localStorage.removeItem(SB_CONFIG_KEY);
    } else {
      localStorage.setItem(SB_CONFIG_KEY, JSON.stringify({
        supabaseUrl: supabaseUrl.trim(),
        supabaseAnonKey: supabaseAnonKey.trim(),
      }));
    }
    return initClient();
  }

  window.CivicBackend = {
    init,
    get isLive() { return Boolean(supabaseClient); },
    get user() { return currentUser; },
    getConfig: getSavedSupabaseConfig,
    saveSupabaseConfig,
    signInWithEmail,
    signUpWithEmail,
    signInLocal,
    signOut,
    fetchReports,
    createReport,
    toggleUpvote,
    resolveReport,
    reopenReport,
    deleteReport,
  };
})();
