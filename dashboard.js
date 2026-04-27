// ═══════════════════════════════════════════════════════
//  dashboard.js  v3
//  Emoji-free: all icons use inline SVG
// ═══════════════════════════════════════════════════════

// ── EMAILJS CONFIG ────────────────────────────────────
const EMAILJS_SERVICE_ID  = "service_xtl11ho";
const EMAILJS_TEMPLATE_ID = "template_msyrgh9";

// ── BASE URL for confirm links ─────────────────────────
const BASE_URL = window.location.origin + window.location.pathname.replace("dashboard.html", "");

// ── INLINE SVG ICONS (replaces emojis) ────────────────
const ICON = {
  pin:      '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  people:   '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  hand:     '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8V6a2 2 0 0 0-4 0v2"/><path d="M14 8V4a2 2 0 0 0-4 0v4"/><path d="M10 8V6a2 2 0 0 0-4 0v6"/><path d="M18 8a2 2 0 0 1 4 0v6a8 8 0 0 1-8 8H9a8 8 0 0 1-5.66-2.34"/></svg>',
  mail:     '<svg class="icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>',
  compass:  '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  check:    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  cross:    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  leaf:     '<svg class="icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8C8 10 5.9 16.17 3.82 21.34"/><path d="M20.59 3.41A1.41 1.41 0 0 0 19.17 2c-5.5 0-10.06 4.2-10.06 9.37 0 1 .17 1.93.46 2.81C12.31 9.75 17 8 17 8z"/></svg>'
};

// ── URGENCY SORT ORDER ────────────────────────────────
const URGENCY_RANK = { high: 3, medium: 2, low: 1 };

// ── STATE ─────────────────────────────────────────────
let allNeeds          = [];
let allVolunteers     = [];
let allAssignments    = [];   // tracks dispatched assignments
let markerMap         = {};
let activeFilters     = new Set(["high", "medium", "low"]);
let selectedNeedId    = null;
let map               = null;
let clusterGroup      = null;

// ── INIT ──────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initMap();
  bindFilterChips();
  bindMatchClose();
  bindEmptyReset();
  waitForFirebase();
});

function waitForFirebase() {
  if (typeof window.subscribeToNeeds === "function") {
    startSubscriptions();
  } else {
    setTimeout(waitForFirebase, 80);
  }
}

// ══════════════════════════════════════════════════════
//  MAP SETUP
// ══════════════════════════════════════════════════════
function initMap() {
  map = L.map("dashboard-map", { zoomControl: true }).setView([20.5937, 78.9629], 5);

  L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/">CARTO</a>',
    subdomains: "abcd",
    maxZoom: 20
  }).addTo(map);

  clusterGroup = L.markerClusterGroup({
    maxClusterRadius: 60,
    spiderfyOnMaxZoom: true,
    showCoverageOnHover: false,
    zoomToBoundsOnClick: true,
    iconCreateFunction(cluster) {
      return L.divIcon({
        html: `<div style="background:rgba(45,90,46,0.85);color:white;font-family:'Nunito',sans-serif;font-weight:700;font-size:13px;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.25);">${cluster.getChildCount()}</div>`,
        className: "", iconSize: [36, 36], iconAnchor: [18, 18]
      });
    }
  });

  map.addLayer(clusterGroup);
}

// ══════════════════════════════════════════════════════
//  FIRESTORE SUBSCRIPTIONS
// ══════════════════════════════════════════════════════
function startSubscriptions() {
  setSyncStatus("loading", "Connecting…");

  // Needs
  window.subscribeToNeeds(snapshot => {
    snapshot.docChanges().forEach(change => {
      const data = { id: change.doc.id, ...change.doc.data() };
      if (change.type === "added")    { allNeeds.push(data); addMarker(data); }
      if (change.type === "modified") { const i = allNeeds.findIndex(n => n.id === data.id); if (i !== -1) allNeeds[i] = data; updateMarker(data); }
      if (change.type === "removed")  { allNeeds = allNeeds.filter(n => n.id !== data.id); removeMarker(data.id); }
    });
    applyFilters();
    hideLoadingOverlay();
    setSyncStatus("live", "Live");
  }, err => {
    console.error(err);
    setSyncStatus("error", "Disconnected");
    hideLoadingOverlay();
  });

  // Volunteers
  window.subscribeToVolunteers(snapshot => {
    allVolunteers = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    if (selectedNeedId) {
      const need = allNeeds.find(n => n.id === selectedNeedId);
      if (need) renderMatchPanel(need);
    }
  });

  // Assignments — live dispatch tracking
  window.subscribeToAssignments(snapshot => {
    allAssignments = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    // Re-render need cards to update dispatch counts
    applyFilters();
    // Re-render match panel if open
    if (selectedNeedId) {
      const need = allNeeds.find(n => n.id === selectedNeedId);
      if (need) renderMatchPanel(need);
    }
  });
}

// ══════════════════════════════════════════════════════
//  MAP MARKERS
// ══════════════════════════════════════════════════════
function addMarker(need) {
  if (!need.lat || !need.lng) return;

  const icon = L.divIcon({
    html: `<div class="map-pin pin-${need.urgency}" data-need-id="${need.id}"></div>`,
    className: "", iconSize: [26, 26], iconAnchor: [13, 26]
  });

  const marker = L.marker([need.lat, need.lng], { icon });
  marker.bindPopup(buildPopupHTML(need), { maxWidth: 260 });
  marker.on("click", () => selectNeed(need.id));

  clusterGroup.addLayer(marker);
  markerMap[need.id] = { marker, urgency: need.urgency };
}

function updateMarker(need) { removeMarker(need.id); addMarker(need); }

function removeMarker(needId) {
  if (markerMap[needId]) {
    clusterGroup.removeLayer(markerMap[needId].marker);
    delete markerMap[needId];
  }
}

function buildPopupHTML(need) {
  const headline = need.headline || truncate(need.description, 60);
  return `
    <div class="popup-inner">
      <span class="popup-badge badge-${need.urgency}">${need.urgency} urgency</span>
      <div class="popup-headline">${headline}</div>
      <div class="popup-meta">
        <span>${ICON.pin} ${need.location || "Unknown"}</span>
        <span>${ICON.people} ${need.peopleAffected || "?"} people affected</span>
        <span>${ICON.hand} ${need.volunteersNeeded || "?"} volunteers needed</span>
      </div>
      <button class="popup-action" onclick="window.selectNeedFromPopup('${need.id}')">
        View & Match Volunteers →
      </button>
    </div>
  `;
}

window.selectNeedFromPopup = (id) => selectNeed(id);

// ══════════════════════════════════════════════════════
//  FILTER LOGIC
// ══════════════════════════════════════════════════════
function bindFilterChips() {
  document.querySelectorAll(".filter-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const level = chip.dataset.level;
      if (activeFilters.has(level)) { activeFilters.delete(level); chip.classList.remove("active"); }
      else { activeFilters.add(level); chip.classList.add("active"); }
      applyFilters();
    });
  });
  document.getElementById("filter-clear").addEventListener("click", resetFilters);
}

function resetFilters() {
  activeFilters = new Set(["high", "medium", "low"]);
  document.querySelectorAll(".filter-chip").forEach(c => c.classList.add("active"));
  applyFilters();
}

function applyFilters() {
  const filtered = allNeeds
    .filter(n => activeFilters.has(n.urgency))
    .sort((a, b) => (URGENCY_RANK[b.urgency] || 0) - (URGENCY_RANK[a.urgency] || 0));

  const filteredIds = new Set(filtered.map(n => n.id));

  Object.entries(markerMap).forEach(([id, { marker }]) => {
    const iconEl = marker.getElement();
    if (!iconEl) return;
    const pin = iconEl.querySelector(".map-pin");
    if (!pin) return;
    filteredIds.has(id) ? pin.classList.remove("dimmed") : pin.classList.add("dimmed");
  });

  renderNeedsList(filtered);
  document.getElementById("panel-count").textContent = filtered.length;
}

// ══════════════════════════════════════════════════════
//  RENDER NEEDS LIST
// ══════════════════════════════════════════════════════
function renderNeedsList(needs) {
  const container  = document.getElementById("needs-list");
  const skeleton   = document.getElementById("skeleton-list");
  const emptyState = document.getElementById("empty-state");

  skeleton.style.display = "none";

  if (needs.length === 0) {
    container.innerHTML = "";
    emptyState.classList.add("show");
    return;
  }

  emptyState.classList.remove("show");
  container.innerHTML = needs.map(n => buildNeedCardHTML(n)).join("");
  container.querySelectorAll(".need-card").forEach(card => {
    card.addEventListener("click", () => selectNeed(card.dataset.needId));
  });
}

function buildNeedCardHTML(need) {
  const headline   = need.headline || truncate(need.description, 72);
  const skills     = (need.skillsRequired || []).slice(0, 4)
    .map(s => `<span class="need-skill-tag">${s}</span>`).join("");
  const isSelected = need.id === selectedNeedId ? "selected" : "";

  // dispatch count for this need
  const dispatched = allAssignments.filter(a => a.needId === need.id).length;
  const needed     = need.volunteersNeeded || 0;
  const countHTML  = dispatched > 0
    ? `<span class="dispatch-count">${ICON.check} ${dispatched} / ${needed} dispatched</span>`
    : "";

  return `
    <div class="need-card ${isSelected}" data-need-id="${need.id}" data-urgency="${need.urgency}">
      <div class="need-card-top">
        <div class="need-headline">${headline}</div>
        <span class="need-urgency-badge badge-${need.urgency}">${need.urgency}</span>
      </div>
      <div class="need-meta">
        <span>${ICON.pin} ${need.location || "Unknown"}</span>
        <span>${ICON.people} ${need.peopleAffected || "?"} affected</span>
      </div>
      ${skills ? `<div class="need-skills">${skills}</div>` : ""}
      ${countHTML ? `<div class="need-dispatch-row">${countHTML}</div>` : ""}
    </div>
  `;
}

// ══════════════════════════════════════════════════════
//  SELECTION
// ══════════════════════════════════════════════════════
function selectNeed(needId) {
  selectedNeedId = needId;
  const need = allNeeds.find(n => n.id === needId);
  if (!need) return;

  document.querySelectorAll(".need-card").forEach(c =>
    c.classList.toggle("selected", c.dataset.needId === needId)
  );

  Object.entries(markerMap).forEach(([id, { marker }]) => {
    const iconEl = marker.getElement();
    if (!iconEl) return;
    const pin = iconEl.querySelector(".map-pin");
    if (!pin) return;
    if (id === needId) { pin.classList.remove("dimmed"); pin.classList.add("focused"); }
    else               { pin.classList.add("dimmed");    pin.classList.remove("focused"); }
  });

  if (need.lat && need.lng) {
    map.setView([need.lat, need.lng], Math.max(map.getZoom(), 10), { animate: true });
    markerMap[needId]?.marker?.openPopup();
  }

  const card = document.querySelector(`.need-card[data-need-id="${needId}"]`);
  if (card) card.scrollIntoView({ behavior: "smooth", block: "nearest" });

  renderMatchPanel(need);
}

function deselectNeed() {
  selectedNeedId = null;
  document.querySelectorAll(".need-card").forEach(c => c.classList.remove("selected"));
  Object.entries(markerMap).forEach(([, { marker }]) => {
    const iconEl = marker.getElement();
    if (!iconEl) return;
    const pin = iconEl.querySelector(".map-pin");
    if (!pin) return;
    pin.classList.remove("dimmed", "focused");
  });
  closeMatchPanel();
  applyFilters();
}

// ══════════════════════════════════════════════════════
//  MATCHING ALGORITHM
// ══════════════════════════════════════════════════════
function matchVolunteers(need) {
  return allVolunteers
    .filter(v => v.available === true)
    .map(vol => {
      let score = 0;
      const matchedSkills = (vol.skills || []).filter(s =>
        (need.skillsRequired || []).includes(s)
      );
      score += matchedSkills.length * 40;

      let distance = null;
      if (vol.lat && vol.lng && need.lat && need.lng) {
        distance = getDistanceKm(vol.lat, vol.lng, need.lat, need.lng);
        score += Math.max(0, 50 - distance);
      }

      if (need.urgency === "high")   score += 20;
      if (need.urgency === "medium") score += 10;

      return { ...vol, score: Math.round(score), distance: distance !== null ? +distance.toFixed(1) : null, matchedSkills };
    })
    .filter(v => v.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, need.volunteersNeeded || 5);
}

function getDistanceKm(lat1, lng1, lat2, lng2) {
  const R    = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a    = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.asin(Math.sqrt(a));
}

// ══════════════════════════════════════════════════════
//  MATCH PANEL
// ══════════════════════════════════════════════════════
function renderMatchPanel(need) {
  const panel   = document.getElementById("match-panel");
  const loading = document.getElementById("match-loading");
  const empty   = document.getElementById("match-empty");
  const results = document.getElementById("match-results");
  const title   = document.getElementById("match-panel-title");

  panel.classList.add("open");
  loading.classList.add("show");
  empty.classList.remove("show");
  results.innerHTML = "";
  title.textContent = `Matched — ${truncate(need.location || "this need", 28)}`;

  setTimeout(() => {
    loading.classList.remove("show");
    const matches = matchVolunteers(need);

    if (matches.length === 0) { empty.classList.add("show"); return; }
    results.innerHTML = matches.map((vol, i) => buildVolunteerCardHTML(vol, i + 1, need)).join("");

    // bind dispatch buttons
    results.querySelectorAll(".dispatch-btn[data-vol-id]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const volId  = btn.dataset.volId;
        const needId = btn.dataset.needId;
        dispatchVolunteer(volId, needId, btn);
      });
    });
  }, 500);
}

function buildVolunteerCardHTML(vol, rank, need) {
  const allSkills     = vol.skills || [];
  const matchedSet    = new Set(vol.matchedSkills || []);
  const distStr       = vol.distance !== null ? `${vol.distance} km away` : "Distance unknown";

  // check if already dispatched
  const alreadyDispatched = allAssignments.some(
    a => a.volunteerId === vol.id && a.needId === need.id
  );

  const skillTags = allSkills.map(s =>
    `<span class="vol-skill ${matchedSet.has(s) ? "matched" : ""}">${s}</span>`
  ).join("");

  const dispatchBtn = alreadyDispatched
    ? `<button class="dispatch-btn" disabled>✓ Dispatched</button>`
    : `<button class="dispatch-btn" data-vol-id="${vol.id}" data-need-id="${need.id}">
         Dispatch →
       </button>`;

  return `
    <div class="volunteer-card">
      <div class="vol-card-top">
        <div class="vol-rank rank-${rank}">${rank}</div>
        <div class="vol-info">
          <div class="vol-name">${vol.firstName} ${vol.lastName}</div>
          <div class="vol-meta">
            <span>${ICON.pin} ${vol.location || "Unknown"}</span>
            <span>${ICON.compass} ${distStr}</span>
          </div>
          <div class="vol-skills">${skillTags}</div>
        </div>
        <div class="vol-score">${vol.score}</div>
      </div>
      <div class="vol-dispatch-row">
        <span class="vol-email-hint">${ICON.mail} ${vol.email || "No email"}</span>
        ${dispatchBtn}
      </div>
    </div>
  `;
}

function closeMatchPanel() {
  document.getElementById("match-panel").classList.remove("open");
  document.getElementById("match-loading").classList.remove("show");
  document.getElementById("match-empty").classList.remove("show");
  document.getElementById("match-results").innerHTML = "";
}

function bindMatchClose() {
  document.getElementById("match-close").addEventListener("click", deselectNeed);
}

function bindEmptyReset() {
  document.getElementById("empty-reset").addEventListener("click", resetFilters);
}

// ══════════════════════════════════════════════════════
//  DISPATCH
// ══════════════════════════════════════════════════════
async function dispatchVolunteer(volunteerId, needId, btnEl) {
  const vol  = allVolunteers.find(v => v.id === volunteerId);
  const need = allNeeds.find(n => n.id === needId);
  if (!vol || !need) return;

  // Optimistic UI
  btnEl.textContent = "Sending…";
  btnEl.classList.add("sending");
  btnEl.disabled = true;

  try {
    // 1. Write assignment to Firestore
    const assignmentId = await window.submitAssignment({
      needId,
      volunteerId,
      volunteerName:   `${vol.firstName} ${vol.lastName}`,
      volunteerEmail:  vol.email,
      volunteerPhone:  vol.phone,
      needLocation:    need.location,
      needDescription: need.description,
      needUrgency:     need.urgency,
      orgName:         need.orgName,
      skillsRequired:  need.skillsRequired,
      status:          "pending"
    });

    // 2. Send confirmation email via EmailJS (non-blocking)
    try {
      await sendDispatchEmail(vol, need, assignmentId);
      showToast(`Email sent to ${vol.firstName} ${vol.lastName}`);
    } catch (emailErr) {
      console.warn("EmailJS not configured — skipping email:", emailErr.message || emailErr);
      showToast(`Dispatched ${vol.firstName} (email skipped — configure EmailJS to send)`);
    }

    // 3. Update button
    btnEl.textContent = "✓ Dispatched";
    btnEl.classList.remove("sending");
    btnEl.disabled = true;

  } catch (err) {
    console.error("Dispatch error:", err);
    btnEl.textContent = "Dispatch →";
    btnEl.classList.remove("sending");
    btnEl.disabled = false;
    showToast("Failed to dispatch. Check console.", true);
  }
}

// ══════════════════════════════════════════════════════
//  EMAILJS
// ══════════════════════════════════════════════════════
async function sendDispatchEmail(vol, need, assignmentId) {
  const confirmUrl = `${BASE_URL}confirm.html?assignmentId=${assignmentId}`;

  // These variable names must match your EmailJS template
  await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
    to_email:        vol.email,
    to_name:         vol.firstName,
    need_location:   need.location    || "Unknown location",
    need_urgency:    need.urgency,
    need_description:need.description || "See the platform for details",
    org_name:        need.orgName     || "ReachOut NGO",
    skills_needed:   (need.skillsRequired || []).join(", "),
    people_affected: need.peopleAffected  || "Unknown",
    confirm_url:     confirmUrl
  });
}

// ══════════════════════════════════════════════════════
//  TOAST
// ══════════════════════════════════════════════════════
let toastTimer = null;

function showToast(msg, isError = false) {
  const toast = document.getElementById("toast");
  const icon  = document.getElementById("toast-icon");
  const label = document.getElementById("toast-msg");

  label.textContent = msg;
  icon.innerHTML  = isError ? ICON.cross : ICON.check;
  toast.classList.toggle("error", isError);
  toast.classList.add("show");

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 3500);
}

// ══════════════════════════════════════════════════════
//  SYNC STATUS + LOADING
// ══════════════════════════════════════════════════════
function setSyncStatus(state, label) {
  document.getElementById("sync-dot").className   = `sync-dot ${state}`;
  document.getElementById("sync-label").className = `sync-label ${state}`;
  document.getElementById("sync-label").textContent = label;
}

let overlayHidden = false;
function hideLoadingOverlay() {
  if (overlayHidden) return;
  overlayHidden = true;
  const o = document.getElementById("loading-overlay");
  o.classList.add("hidden");
  setTimeout(() => o.remove(), 500);
}

// ══════════════════════════════════════════════════════
//  UTILITY
// ══════════════════════════════════════════════════════
function truncate(str, max) {
  if (!str) return "No description";
  return str.length <= max ? str : str.slice(0, max).trim() + "…";
}
