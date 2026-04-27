// ═══════════════════════════════════════════════════════
//  confirm.js
//  1. Read ?assignmentId= from URL
//  2. Fetch that document from Firestore
//  3. Populate all fields on the page
//  4. Handle confirm / decline button clicks
//  5. Write status back to Firestore
//  6. Show appropriate response screen
// ═══════════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", () => {
  waitForFirebase();
});

function waitForFirebase() {
  if (typeof window.getAssignment === "function") {
    init();
  } else {
    setTimeout(waitForFirebase, 80);
  }
}

async function init() {
  // ── 1. Read assignment ID from URL ──────────────────
  const params       = new URLSearchParams(window.location.search);
  const assignmentId = params.get("assignmentId");

  if (!assignmentId) {
    showState("error");
    return;
  }

  // ── 2. Fetch from Firestore ──────────────────────────
  let assignment;
  try {
    assignment = await window.getAssignment(assignmentId);
  } catch (err) {
    console.error("Failed to load assignment:", err);
    showState("error");
    return;
  }

  if (!assignment) {
    showState("error");
    return;
  }

  // ── 3. Already responded? ────────────────────────────
  if (assignment.status === "confirmed") {
    document.getElementById("done-icon-svg").innerHTML = '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    document.getElementById("done-title").textContent = "You already confirmed this assignment.";
    document.getElementById("done-sub").textContent   = `You said you'd be at ${assignment.needLocation}.`;
    showState("done");
    return;
  }

  if (assignment.status === "declined") {
    document.getElementById("done-icon-svg").innerHTML = '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';
    document.getElementById("done-title").textContent = "You already declined this assignment.";
    document.getElementById("done-sub").textContent   = "The coordinator was notified.";
    showState("done");
    return;
  }

  // ── 4. Populate the confirm card ────────────────────
  populatePage(assignment);
  showState("main");

  // ── 5. Bind buttons ──────────────────────────────────
  document.getElementById("btn-confirm").addEventListener("click",
    () => respond(assignmentId, "confirmed", assignment)
  );
  document.getElementById("btn-decline").addEventListener("click",
    () => respond(assignmentId, "declined",  assignment)
  );
}

// ── POPULATE PAGE ───────────────────────────────────────
function populatePage(a) {
  // greeting
  const firstName = (a.volunteerName || "Volunteer").split(" ")[0];
  document.getElementById("vol-name").textContent = firstName;

  // left panel — mission details
  const urgency = a.needUrgency || "medium";
  document.getElementById("urgency-text").textContent  = `${capitalize(urgency)} Urgency`;
  document.getElementById("urgency-dot").className     = `urg-dot ${urgency}`;
  document.getElementById("need-location").textContent = a.needLocation    || "Unknown location";
  document.getElementById("org-name").textContent      = a.orgName         || "NGO Partner";
  document.getElementById("people-affected").textContent =
    a.peopleAffected ? `${a.peopleAffected} people affected` : "Community members affected";

  // skills
  const skills = a.skillsRequired || [];

  // right panel
  document.getElementById("need-description").textContent =
    a.needDescription || "No description provided. Contact your coordinator for details.";

  // skill chips
  const chipsContainer = document.getElementById("skills-chips");
  chipsContainer.innerHTML = skills.length > 0
    ? skills.map(s => `<span class="skill-chip">${s}</span>`).join("")
    : `<span class="skill-chip">General Assistance</span>`;
}

// ── RESPOND ─────────────────────────────────────────────
async function respond(assignmentId, status, assignment) {
  const confirmBtn = document.getElementById("btn-confirm");
  const declineBtn = document.getElementById("btn-decline");

  // Disable both buttons immediately
  confirmBtn.disabled = true;
  declineBtn.disabled = true;
  confirmBtn.innerHTML = status === "confirmed" ? "Confirming…" : "I'll be there";
  declineBtn.innerHTML = status === "declined"  ? "Declining…"  : "Can't make it";

  try {
    await window.updateAssignmentStatus(assignmentId, status);

    if (status === "confirmed") {
      document.getElementById("confirmed-location").textContent =
        `Location: ${assignment.needLocation || "Location on file"}`;
      showResponseScreen("confirmed");
    } else {
      showResponseScreen("declined");
    }

  } catch (err) {
    console.error("Failed to update assignment:", err);
    confirmBtn.disabled = false;
    declineBtn.disabled = false;
    confirmBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> I'll be there`;
    declineBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> Can't make it`;
    alert("Something went wrong. Please try again.");
  }
}

// ── STATE HELPERS ────────────────────────────────────────
function showState(state) {
  document.getElementById("state-loading").classList.add("hidden");
  document.getElementById("state-error").classList.add("hidden");
  document.getElementById("state-done").classList.add("hidden");
  document.getElementById("confirm-wrap").classList.add("hidden");

  if (state === "loading") document.getElementById("state-loading").classList.remove("hidden");
  if (state === "error")   document.getElementById("state-error").classList.remove("hidden");
  if (state === "done")    document.getElementById("state-done").classList.remove("hidden");
  if (state === "main")    document.getElementById("confirm-wrap").classList.remove("hidden");
}

function showResponseScreen(type) {
  document.getElementById("confirm-wrap").classList.add("hidden");
  document.getElementById(`screen-${type}`).classList.remove("hidden");
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
