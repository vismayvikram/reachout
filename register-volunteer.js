// ═══════════════════════════════════════════════════════
//  register-volunteer.js
//  Handles: skill chips, map, step navigation,
//           validation, form collection, submit
//
//  Depends on:
//    - Leaflet (loaded via CDN in HTML)
//    - window.submitToFirebase()  ← set by firebase-config.js
// ═══════════════════════════════════════════════════════

// ── SKILLS LIST ─────────────────────────────────────────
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

// ── ON PAGE LOAD ─────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  renderSkillChips();
  bindButtons();
});

// ── RENDER SKILL CHIPS ───────────────────────────────────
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

// ── BIND BUTTON EVENTS ───────────────────────────────────
//  Using addEventListener instead of onclick="" in HTML
//  to keep JS fully separate from HTML
function bindButtons() {
  document.getElementById("step1-next").addEventListener("click", () => nextStep(1));
  document.getElementById("step2-back").addEventListener("click", () => prevStep(2));
  document.getElementById("step2-next").addEventListener("click", () => nextStep(2));
  document.getElementById("step3-back").addEventListener("click", () => prevStep(3));
  document.getElementById("submitBtn").addEventListener("click", submitForm);
  document.getElementById("home-btn").addEventListener("click", () => {
    window.location.href = "index.html";
  });
}

// ── STEP NAVIGATION ──────────────────────────────────────
function setStep(n) {
  currentStep = n;

  // toggle sections
  [1, 2, 3].forEach(i => {
    document.getElementById(`section-${i}`)
      .classList.toggle("active", i === n);
  });

  // update step indicator bubbles + lines
  [1, 2, 3].forEach(i => {
    const ind = document.getElementById(`step-${i}-ind`);
    ind.classList.remove("active", "done");
    if (i === n) ind.classList.add("active");
    if (i < n)   ind.classList.add("done");

    const line = document.getElementById(`line-${i}`);
    if (line) line.classList.toggle("done", i < n);
  });

  // lazy-init map only when step 3 is first shown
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
    const required = ["firstName", "lastName", "email", "phone"];
    let allFilled = true;

    required.forEach(id => {
      const el = document.getElementById(id);
      el.classList.remove("error");
      if (!el.value.trim()) {
        el.classList.add("error");
        allFilled = false;
      }
    });

    if (!allFilled) {
      flashError("Please fill in all required fields.");
      return false;
    }

    const email = document.getElementById("email").value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      document.getElementById("email").classList.add("error");
      flashError("Please enter a valid email address.");
      return false;
    }
  }

  if (step === 2) {
    const checked = document.querySelectorAll("#skills-container input:checked");
    if (checked.length === 0) {
      flashError("Please select at least one skill.");
      return false;
    }
  }

  return true;
}

// simple inline error message — no alert()
function flashError(msg) {
  // remove any existing error banner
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

  const map = L.map("volunteer-map").setView([20.5937, 78.9629], 5);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "© OpenStreetMap contributors"
  }).addTo(map);

  // custom green pin icon
  const pinIcon = L.divIcon({
    html: `<div style="
      background: #2D5A2E;
      border: 3px solid white;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      width: 22px;
      height: 22px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
    "></div>`,
    iconSize:   [22, 22],
    iconAnchor: [11, 22]
  });

  map.on("click", e => {
    selectedLat = +e.latlng.lat.toFixed(5);
    selectedLng = +e.latlng.lng.toFixed(5);

    // remove old marker
    if (marker) map.removeLayer(marker);
    marker = L.marker([selectedLat, selectedLng], { icon: pinIcon }).addTo(map);
    marker.bindPopup("Your location").openPopup();

    // update display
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
    firstName:    document.getElementById("firstName").value.trim(),
    lastName:     document.getElementById("lastName").value.trim(),
    email:        document.getElementById("email").value.trim(),
    phone:        document.getElementById("phone").value.trim(),
    bio:          document.getElementById("bio").value.trim(),
    available:    document.getElementById("available").checked,
    skills,
    hoursPerWeek: document.getElementById("hoursPerWeek").value,
    experience:   document.getElementById("experience").value,
    lat:          selectedLat,
    lng:          selectedLng,
    location:     document.getElementById("locationLabel").value.trim()
  };
}

// ── SUBMIT ───────────────────────────────────────────────
async function submitForm() {
  if (!selectedLat || !selectedLng) {
    flashError("Please click on the map to set your location.");
    return;
  }

  const data = collectFormData();
  const btn  = document.getElementById("submitBtn");

  btn.disabled    = true;
  btn.textContent = "Registering...";

  try {
    // calls window.submitToFirebase() defined in firebase-config.js
    const id = await window.submitToFirebase(data);
    showSuccess(id);

  } catch (err) {
    console.error("Submit error:", err);
    flashError("Something went wrong. Check your Firebase config.");
    btn.disabled    = false;
    btn.textContent = "Register as Volunteer 🌱";
  }
}

// ── SHOW SUCCESS SCREEN ──────────────────────────────────
function showSuccess(volunteerId) {
  // hide all form parts
  document.querySelectorAll(".form-section").forEach(s => {
    s.style.display = "none";
  });
  document.querySelector(".steps").style.display      = "none";
  document.querySelector(".form-header").style.display = "none";

  // show success
  document.getElementById("volunteer-id").textContent = volunteerId;
  document.getElementById("success-screen").classList.add("show");
}
