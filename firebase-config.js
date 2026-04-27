// ═══════════════════════════════════════════════════════
//  firebase-config.js  — COMPAT VERSION
//  Runs globally without ES Modules to bypass file:/// CORS
// ═══════════════════════════════════════════════════════

// ── YOUR CONFIG ─────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyASSQYKjA2Cl4MNfDiK_a5eWWpmP3y2d4s",
  authDomain: "reachout-37ce6.firebaseapp.com",
  projectId: "reachout-37ce6",
  storageBucket: "reachout-37ce6.firebasestorage.app",
  messagingSenderId: "11248935058",
  appId: "1:11248935058:web:afe825e0e6f7c0358d064b"
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

// ════════════════════════════════════════════════════════
//  REAL-TIME SUBSCRIPTIONS  (dashboard only)
// ════════════════════════════════════════════════════════

function subscribeToNeeds(onData, onError) {
  return db.collection("needs").onSnapshot(onData, onError);
}

function subscribeToVolunteers(onData, onError) {
  return db.collection("volunteers").onSnapshot(onData, onError || console.error);
}

function subscribeToAssignments(onData, onError) {
  return db.collection("assignments").onSnapshot(onData, onError || console.error);
}

// ════════════════════════════════════════════════════════
//  VOLUNTEERS
// ════════════════════════════════════════════════════════

async function submitToFirebase(data) {
  const ref = await db.collection("volunteers").add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });
  return ref.id;
}

async function getAvailableVolunteers() {
  const snap = await db.collection("volunteers").where("available", "==", true).get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function getVolunteersBySkill(skill) {
  const snap = await db.collection("volunteers")
    .where("skills", "array-contains", skill)
    .where("available", "==", true)
    .get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function setVolunteerAvailability(volunteerId, isAvailable) {
  await db.collection("volunteers").doc(volunteerId).update({ available: isAvailable });
}

// ════════════════════════════════════════════════════════
//  NEEDS
// ════════════════════════════════════════════════════════

async function submitNeedToFirebase(data) {
  const ref = await db.collection("needs").add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp()
  });
  return ref.id;
}

async function getAllNeeds() {
  const snap = await db.collection("needs").get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function getOpenNeeds() {
  const snap = await db.collection("needs").where("status", "==", "open").get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

async function updateNeedHeadline(needId, headline) {
  await db.collection("needs").doc(needId).update({ headline });
}

async function markNeedFilled(needId) {
  await db.collection("needs").doc(needId).update({ status: "filled" });
}

// ════════════════════════════════════════════════════════
//  ASSIGNMENTS  (dispatch + confirmation flow)
// ════════════════════════════════════════════════════════

async function submitAssignment(data) {
  const ref = await db.collection("assignments").add({
    ...data,
    status: "pending",
    dispatchedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
  return ref.id;
}

async function getAssignment(assignmentId) {
  const snap = await db.collection("assignments").doc(assignmentId).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...snap.data() };
}

async function updateAssignmentStatus(assignmentId, status) {
  await db.collection("assignments").doc(assignmentId).update({
    status,
    respondedAt: firebase.firestore.FieldValue.serverTimestamp()
  });
}

// ════════════════════════════════════════════════════════
//  STATS  (form pages + landing)
// ════════════════════════════════════════════════════════

async function loadLandingStats() {
  const [volSnap, needsSnap, matchSnap] = await Promise.all([
    db.collection("volunteers").where("available", "==", true).get(),
    db.collection("needs").where("status", "==", "open").get(),
    db.collection("assignments").where("status", "==", "confirmed").get()
  ]);
  return {
    volunteers: volSnap.size,
    needs:      needsSnap.size,
    matches:    matchSnap.size
  };
}

async function loadStats() {
  try {
    const stats = await loadLandingStats();
    const el = id => document.getElementById(id);
    if (el("stat-vol"))   el("stat-vol").textContent   = stats.volunteers;
    if (el("stat-needs")) el("stat-needs").textContent = stats.needs;
    if (el("stat-match")) el("stat-match").textContent = stats.matches;
    if (el("stat-open"))  el("stat-open").textContent  = stats.needs;
  } catch (e) {
    console.warn("Firebase stats unavailable:", e.message);
  }
}

// ── EXPOSE ALL TO WINDOW ─────────────────────────────────
window.subscribeToNeeds         = subscribeToNeeds;
window.subscribeToVolunteers    = subscribeToVolunteers;
window.subscribeToAssignments   = subscribeToAssignments;
window.submitToFirebase         = submitToFirebase;
window.submitNeedToFirebase     = submitNeedToFirebase;
window.getAvailableVolunteers   = getAvailableVolunteers;
window.getVolunteersBySkill     = getVolunteersBySkill;
window.getAllNeeds               = getAllNeeds;
window.getOpenNeeds             = getOpenNeeds;
window.updateNeedHeadline       = updateNeedHeadline;
window.markNeedFilled           = markNeedFilled;
window.submitAssignment         = submitAssignment;
window.getAssignment            = getAssignment;
window.updateAssignmentStatus   = updateAssignmentStatus;
window.setVolunteerAvailability = setVolunteerAvailability;
window.loadLandingStats         = loadLandingStats;

loadStats();
