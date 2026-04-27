// ═══════════════════════════════════════════════════════
//  submit-need.js
//  Handles: urgency selection, skill chips, map,
//           step navigation, validation, submit
//
//  Depends on:
//    - Leaflet (CDN)
//    - window.submitNeedToFirebase()  ← set by firebase-config.js
// ═══════════════════════════════════════════════════════

// ── SKILLS LIST (must match register-volunteer.js) ──────
const ALL_SKILLS = [
  "First Aid", "Medical Support", "Driving", "Cooking",
  "Construction", "Teaching", "Counselling", "Logistics",
  "Translation", "IT Support", "Photography", "Social Media",
  "Fundraising", "Child Care", "Elder Care", "Animal Care",
  "Legal Aid", "Engineering", "Clean Water", "Disaster Relief"
];

// ── STATE ────────────────────────────────────────────────
let selectedLat    = null;
let selectedLng    = null;
let marker         = null;
let mapInitialized = false;
let currentStep    = 1;
let selectedUrgency = "high"; // default

// ── ON LOAD ──────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderSkillChips();
  bindButtons();
  bindUrgencyButtons();
});

// ── SKILL CHIPS ──────────────────────────────────────────
function renderSkillChips() {
  const container = document.getElementById("skills-container");
  ALL_SKILLS.forEach(skill => {
    const label = document.createElement("label");
    label.className = "chip-label";
    label.innerHTML = `
      <input type="checkbox" value="${skill}" />
      <span class="chip">${skill}</span>
    `;
    container.appendChild(label);
  });
}

// ── URGENCY BUTTONS ──────────────────────────────────────
function bindUrgencyButtons() {
  document.querySelectorAll(".urgency-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".urgency-btn").forEach(b =>
        b.classList.remove("active")
      );
      btn.classList.add("active");
      selectedUrgency = btn.dataset.level;
    });
  });
}

// ── BIND BUTTON EVENTS ───────────────────────────────────
function bindButtons() {
  document.getElementById("step1-next").addEventListener("click", () => nextStep(1));
  document.getElementById("step2-back").addEventListener("click", () => prevStep(2));
  document.getElementById("step2-next").addEventListener("click", () => nextStep(2));
  document.getElementById("step3-back").addEventListener("click", () => prevStep(3));
  document.getElementById("submitBtn").addEventListener("click", submitForm);
  document.getElementById("home-btn").addEventListener("click", () => {
    window.location.href = "index.html";
  });
  document.getElementById("another-btn").addEventListener("click", () => {
    window.location.reload();
  });
}

// ── STEP NAVIGATION ──────────────────────────────────────
function setStep(n) {
  currentStep = n;

  [1, 2, 3].forEach(i => {
    document.getElementById(`section-${i}`)
      .classList.toggle("active", i === n);
  });

  [1, 2, 3].forEach(i => {
    const ind = document.getElementById(`step-${i}-ind`);
    ind.classList.remove("active", "done");
    if (i === n) ind.classList.add("active");
    if (i < n)   ind.classList.add("done");

    const line = document.getElementById(`line-${i}`);
    if (line) line.classList.toggle("done", i < n);
  });

  if (n === 3) initMap();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function nextStep(current) {
  if (!validateStep(current)) return;
  setStep(current + 1);
}

function prevStep(current) {
  setStep(current - 1);
}

// ── VALIDATION ───────────────────────────────────────────
function validateStep(step) {
  if (step === 1) {
    const required = ["orgName", "reporterName", "reporterPhone"];
    let ok = true;
    required.forEach(id => {
      const el = document.getElementById(id);
      el.classList.remove("error");
      if (!el.value.trim()) {
        el.classList.add("error");
        ok = false;
      }
    });
    if (!ok) {
      flashError("Please fill in organisation name, your name, and contact number.");
      return false;
    }
  }

  if (step === 2) {
    const desc = document.getElementById("description");
    const ppl  = document.getElementById("peopleAffected");
    const vols = document.getElementById("volunteersNeeded");

    desc.classList.remove("error");
    ppl.classList.remove("error");
    vols.classList.remove("error");

    if (!desc.value.trim()) {
      desc.classList.add("error");
      flashError("Please describe the situation.");
      return false;
    }

    if (!ppl.value || ppl.value < 1) {
      ppl.classList.add("error");
      flashError("Please enter how many people are affected.");
      return false;
    }

    if (!vols.value || vols.value < 1) {
      vols.classList.add("error");
      flashError("Please enter how many volunteers are needed.");
      return false;
    }

    const checked = document.querySelectorAll("#skills-container input:checked");
    if (checked.length === 0) {
      flashError("Please select at least one required skill — this is needed for volunteer matching.");
      return false;
    }
  }

  return true;
}

// ── INLINE ERROR BANNER ──────────────────────────────────
function flashError(msg) {
  const existing = document.getElementById("error-banner");
  if (existing) existing.remove();

  const banner = document.createElement("div");
  banner.id = "error-banner";
  banner.textContent = msg;
  Object.assign(banner.style, {
    background: "#fdecea",
    color: "#c62828",
    padding: "12px 16px",
    borderRadius: "10px",
    fontSize: "14px",
    fontWeight: "600",
    border: "1px solid #f5c6c6",
    marginTop: "-8px"
  });

  const section = document.getElementById(`section-${currentStep}`);
  section.insertBefore(banner, section.querySelector(".btn-row"));
  setTimeout(() => banner.remove(), 3500);
}

// ── LEAFLET MAP ──────────────────────────────────────────
function initMap() {
  if (mapInitialized) return;
  mapInitialized = true;

  const map = L.map("need-map").setView([20.5937, 78.9629], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(map);

  // red pin for needs (vs green for volunteers)
  const pinIcon = L.divIcon({
    html: `<div style="
      background: #C4622D;
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      width: 22px; height: 22px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    "></div>`,
    iconSize:   [22, 22],
    iconAnchor: [11, 22]
  });

  map.on("click", e => {
    selectedLat = +e.latlng.lat.toFixed(5);
    selectedLng = +e.latlng.lng.toFixed(5);

    if (marker) map.removeLayer(marker);
    marker = L.marker([selectedLat, selectedLng], { icon: pinIcon }).addTo(map);
    marker.bindPopup("Need location").openPopup();

    document.getElementById("lat-display").textContent = selectedLat;
    document.getElementById("lng-display").textContent = selectedLng;
  });
}

// ── COLLECT FORM DATA ────────────────────────────────────
function collectFormData() {
  const skills = Array.from(
    document.querySelectorAll("#skills-container input:checked")
  ).map(el => el.value);

  return {
    // org info
    orgName:        document.getElementById("orgName").value.trim(),
    reporterName:   document.getElementById("reporterName").value.trim(),
    reporterPhone:  document.getElementById("reporterPhone").value.trim(),
    reporterEmail:  document.getElementById("reporterEmail").value.trim(),

    // problem info
    urgency:         selectedUrgency,
    description:     document.getElementById("description").value.trim(),
    peopleAffected:  parseInt(document.getElementById("peopleAffected").value),
    volunteersNeeded:parseInt(document.getElementById("volunteersNeeded").value),
    duration:        document.getElementById("duration").value,
    skillsRequired:  skills,

    // location
    lat:      selectedLat,
    lng:      selectedLng,
    location: document.getElementById("locationLabel").value.trim(),

    // auto fields
    status:   "open",
    headline: ""    // filled later by Gemini on dashboard
  };
}

// ── SUBMIT ───────────────────────────────────────────────
async function submitForm() {
  if (!selectedLat || !selectedLng) {
    flashError("Please click the map to pin the location of the need.");
    return;
  }

  const data = collectFormData();
  const btn  = document.getElementById("submitBtn");

  btn.disabled    = true;
  btn.textContent = "Submitting...";

  try {
    const id = await window.submitNeedToFirebase(data);
    showSuccess(id);
  } catch (err) {
    console.error("Submit error:", err);
    flashError("Something went wrong. Check your Firebase config.");
    btn.disabled    = false;
    btn.textContent = "Submit Report 🚨";
  }
}

// ── SUCCESS SCREEN ───────────────────────────────────────
function showSuccess(needId) {
  document.querySelectorAll(".form-section").forEach(s => s.style.display = "none");
  document.querySelector(".steps").style.display       = "none";
  document.querySelector(".form-header").style.display = "none";

  document.getElementById("need-id").textContent = needId;
  document.getElementById("success-screen").classList.add("show");
}
