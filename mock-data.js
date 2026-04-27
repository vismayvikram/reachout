// ═══════════════════════════════════════════════════════
//  mock-data.js  — Drop-in replacement for firebase-config.js
//  Provides realistic dummy data so the dashboard can be
//  tested without a Firebase backend.
//
//  ➜ Remove this file and switch back to firebase-config.js
//    once you're ready to integrate Firebase.
// ═══════════════════════════════════════════════════════

// ── MOCK DATA ──────────────────────────────────────────

const MOCK_NEEDS = [
  {
    id: "need-001",
    headline: "Flood relief — food & clean water supply",
    description: "Severe flooding has displaced approximately 200 families in the low-lying areas. Urgent requirement for clean drinking water, dry rations, and temporary tarpaulins.",
    location: "Patna, Bihar",
    lat: 25.6093,
    lng: 85.1376,
    urgency: "high",
    peopleAffected: 850,
    volunteersNeeded: 12,
    skillsRequired: ["First Aid", "Logistics", "Driving", "Water Purification"],
    orgName: "Bihar Relief Foundation",
    status: "open"
  },
  {
    id: "need-002",
    headline: "Mobile medical camp — rural primary healthcare",
    description: "Monthly medical camp needed at a tribal village with no access to healthcare facilities within 40 km radius. MBBS doctors, nurses and pharmacists required.",
    location: "Koraput, Odisha",
    lat: 18.8107,
    lng: 82.7136,
    urgency: "high",
    peopleAffected: 320,
    volunteersNeeded: 8,
    skillsRequired: ["Medical", "First Aid", "Counselling"],
    orgName: "Tribal Health Initiative",
    status: "open"
  },
  {
    id: "need-003",
    headline: "School rebuilding after cyclone damage",
    description: "Community school roof was blown off during the recent cyclone. Need skilled masons and carpenters along with general helpers for reconstruction.",
    location: "Puri, Odisha",
    lat: 19.8134,
    lng: 85.8315,
    urgency: "medium",
    peopleAffected: 150,
    volunteersNeeded: 10,
    skillsRequired: ["Construction", "Carpentry", "Logistics"],
    orgName: "Rebuild Odisha Trust",
    status: "open"
  },
  {
    id: "need-004",
    headline: "Earthquake aftershock prep — evacuation assistance",
    description: "Following the 5.2 earthquake, aftershocks are expected. Need trained volunteers to assist with evacuation drills and emergency shelter setup in 3 wards.",
    location: "Joshimath, Uttarakhand",
    lat: 30.5550,
    lng: 79.5643,
    urgency: "high",
    peopleAffected: 1200,
    volunteersNeeded: 15,
    skillsRequired: ["Search & Rescue", "First Aid", "Logistics", "Counselling"],
    orgName: "Himalayan Disaster Response",
    status: "open"
  },
  {
    id: "need-005",
    headline: "Drought-affected village — water tanker coordination",
    description: "Water scarcity has reached critical levels. Need volunteers to coordinate daily water tanker distribution across 5 hamlets.",
    location: "Latur, Maharashtra",
    lat: 18.4088,
    lng: 76.5604,
    urgency: "medium",
    peopleAffected: 500,
    volunteersNeeded: 6,
    skillsRequired: ["Logistics", "Driving", "Water Purification"],
    orgName: "Maharashtra Water Aid",
    status: "open"
  },
  {
    id: "need-006",
    headline: "Trauma counselling for flood survivors",
    description: "Children and elderly in relief camps showing signs of PTSD and anxiety. Licensed counselors and mental health professionals needed for group therapy sessions.",
    location: "Wayanad, Kerala",
    lat: 11.6854,
    lng: 76.1320,
    urgency: "medium",
    peopleAffected: 200,
    volunteersNeeded: 4,
    skillsRequired: ["Counselling", "Medical", "Teaching"],
    orgName: "Kerala Mental Health Network",
    status: "open"
  },
  {
    id: "need-007",
    headline: "Community kitchen setup for migrant workers",
    description: "Around 300 stranded migrant workers need cooked meals daily. Looking for volunteers who can cook, manage supplies, and handle distribution.",
    location: "Surat, Gujarat",
    lat: 21.1702,
    lng: 72.8311,
    urgency: "low",
    peopleAffected: 300,
    volunteersNeeded: 8,
    skillsRequired: ["Cooking", "Logistics", "Driving"],
    orgName: "Surat Social Welfare",
    status: "open"
  },
  {
    id: "need-008",
    headline: "Digital literacy drive for rural women",
    description: "NGO running a 2-week digital literacy program for women self-help groups. Need volunteers comfortable teaching smartphones, UPI, and basic internet usage.",
    location: "Udaipur, Rajasthan",
    lat: 24.5854,
    lng: 73.7125,
    urgency: "low",
    peopleAffected: 80,
    volunteersNeeded: 5,
    skillsRequired: ["Teaching", "IT Support"],
    orgName: "Rajasthan Women Empowerment Trust",
    status: "open"
  }
];

const MOCK_VOLUNTEERS = [
  {
    id: "vol-001",
    firstName: "Arjun",
    lastName: "Mehta",
    email: "arjun.mehta@example.com",
    phone: "+91 98765 43210",
    location: "Patna, Bihar",
    lat: 25.5941,
    lng: 85.1376,
    skills: ["First Aid", "Logistics", "Driving"],
    available: true
  },
  {
    id: "vol-002",
    firstName: "Priya",
    lastName: "Sharma",
    email: "priya.sharma@example.com",
    phone: "+91 87654 32109",
    location: "Ranchi, Jharkhand",
    lat: 23.3441,
    lng: 85.3096,
    skills: ["Medical", "First Aid", "Counselling"],
    available: true
  },
  {
    id: "vol-003",
    firstName: "Rahul",
    lastName: "Verma",
    email: "rahul.verma@example.com",
    phone: "+91 76543 21098",
    location: "Bhubaneswar, Odisha",
    lat: 20.2961,
    lng: 85.8245,
    skills: ["Construction", "Carpentry", "Logistics"],
    available: true
  },
  {
    id: "vol-004",
    firstName: "Sneha",
    lastName: "Patil",
    email: "sneha.patil@example.com",
    phone: "+91 65432 10987",
    location: "Pune, Maharashtra",
    lat: 18.5204,
    lng: 73.8567,
    skills: ["Teaching", "Counselling", "IT Support"],
    available: true
  },
  {
    id: "vol-005",
    firstName: "Vikram",
    lastName: "Singh",
    email: "vikram.singh@example.com",
    phone: "+91 54321 09876",
    location: "Dehradun, Uttarakhand",
    lat: 30.3165,
    lng: 78.0322,
    skills: ["Search & Rescue", "First Aid", "Driving", "Logistics"],
    available: true
  },
  {
    id: "vol-006",
    firstName: "Ananya",
    lastName: "Nair",
    email: "ananya.nair@example.com",
    phone: "+91 43210 98765",
    location: "Kochi, Kerala",
    lat: 9.9312,
    lng: 76.2673,
    skills: ["Medical", "Counselling", "First Aid"],
    available: true
  },
  {
    id: "vol-007",
    firstName: "Deepak",
    lastName: "Joshi",
    email: "deepak.joshi@example.com",
    phone: "+91 32109 87654",
    location: "Jodhpur, Rajasthan",
    lat: 26.2389,
    lng: 73.0243,
    skills: ["Teaching", "Logistics", "Cooking"],
    available: true
  },
  {
    id: "vol-008",
    firstName: "Meera",
    lastName: "Desai",
    email: "meera.desai@example.com",
    phone: "+91 21098 76543",
    location: "Surat, Gujarat",
    lat: 21.1702,
    lng: 72.8311,
    skills: ["Cooking", "Logistics", "First Aid"],
    available: true
  },
  {
    id: "vol-009",
    firstName: "Rohan",
    lastName: "Kumar",
    email: "rohan.kumar@example.com",
    phone: "+91 10987 65432",
    location: "Lucknow, Uttar Pradesh",
    lat: 26.8467,
    lng: 80.9462,
    skills: ["Driving", "Logistics", "Water Purification"],
    available: true
  },
  {
    id: "vol-010",
    firstName: "Kavita",
    lastName: "Reddy",
    email: "kavita.reddy@example.com",
    phone: "+91 09876 54321",
    location: "Hyderabad, Telangana",
    lat: 17.3850,
    lng: 78.4867,
    skills: ["Medical", "First Aid", "Teaching", "Counselling"],
    available: true
  },
  {
    id: "vol-011",
    firstName: "Amit",
    lastName: "Patel",
    email: "amit.patel@example.com",
    phone: "+91 98001 23456",
    location: "Ahmedabad, Gujarat",
    lat: 23.0225,
    lng: 72.5714,
    skills: ["Water Purification", "Construction", "Driving"],
    available: true
  },
  {
    id: "vol-012",
    firstName: "Fatima",
    lastName: "Sheikh",
    email: "fatima.sheikh@example.com",
    phone: "+91 87001 23456",
    location: "Mumbai, Maharashtra",
    lat: 19.0760,
    lng: 72.8777,
    skills: ["Counselling", "Teaching", "IT Support"],
    available: false
  }
];

const MOCK_ASSIGNMENTS = [
  {
    id: "assign-001",
    needId: "need-001",
    volunteerId: "vol-001",
    volunteerName: "Arjun Mehta",
    volunteerEmail: "arjun.mehta@example.com",
    needLocation: "Patna, Bihar",
    needUrgency: "high",
    status: "confirmed"
  },
  {
    id: "assign-002",
    needId: "need-002",
    volunteerId: "vol-002",
    volunteerName: "Priya Sharma",
    volunteerEmail: "priya.sharma@example.com",
    needLocation: "Koraput, Odisha",
    needUrgency: "high",
    status: "pending"
  }
];

// ── MOCK FIRESTORE SNAPSHOT FACTORY ────────────────────

function createMockSnapshot(items) {
  const docs = items.map(item => ({
    id: item.id,
    data: () => {
      const { id, ...rest } = item;
      return rest;
    },
    exists: () => true
  }));

  return {
    docs,
    size: docs.length,
    docChanges: () => docs.map(d => ({
      type: "added",
      doc: d
    }))
  };
}

// ── SUBSCRIBE FUNCTIONS (simulate real-time with a short delay) ───

let needsCallbacks = [];
let volunteersCallbacks = [];
let assignmentsCallbacks = [];

// Local mutable copies so dispatches during the session show up
let liveNeeds       = [...MOCK_NEEDS];
let liveVolunteers  = [...MOCK_VOLUNTEERS];
let liveAssignments = [...MOCK_ASSIGNMENTS];
let assignmentCounter = 100;

function subscribeToNeeds(onData, onError) {
  needsCallbacks.push(onData);
  setTimeout(() => {
    try { onData(createMockSnapshot(liveNeeds)); }
    catch (e) { if (onError) onError(e); }
  }, 400);
  return () => {};   // unsubscribe stub
}

function subscribeToVolunteers(onData, onError) {
  volunteersCallbacks.push(onData);
  setTimeout(() => {
    try { onData(createMockSnapshot(liveVolunteers)); }
    catch (e) { if (onError) onError(e); }
  }, 500);
  return () => {};
}

function subscribeToAssignments(onData, onError) {
  assignmentsCallbacks.push(onData);
  setTimeout(() => {
    try { onData(createMockSnapshot(liveAssignments)); }
    catch (e) { if (onError) onError(e); }
  }, 600);
  return () => {};
}

// ── WRITE FUNCTIONS (simulate Firestore writes) ───────

async function submitAssignment(data) {
  const id = `assign-mock-${++assignmentCounter}`;
  const assignment = { id, ...data };
  liveAssignments.push(assignment);

  // Notify listeners so the UI updates like a real-time database
  setTimeout(() => {
    assignmentsCallbacks.forEach(cb => cb(createMockSnapshot(liveAssignments)));
  }, 200);

  return id;
}

async function submitToFirebase(data) {
  const id = `vol-mock-${Date.now()}`;
  liveVolunteers.push({ id, ...data, available: true });
  setTimeout(() => {
    volunteersCallbacks.forEach(cb => cb(createMockSnapshot(liveVolunteers)));
  }, 200);
  return id;
}

async function submitNeedToFirebase(data) {
  const id = `need-mock-${Date.now()}`;
  liveNeeds.push({ id, ...data, status: "open" });
  setTimeout(() => {
    needsCallbacks.forEach(cb => cb(createMockSnapshot(liveNeeds)));
  }, 200);
  return id;
}

async function getAvailableVolunteers() {
  return liveVolunteers.filter(v => v.available);
}

async function getVolunteersBySkill(skill) {
  return liveVolunteers.filter(v => v.available && (v.skills || []).includes(skill));
}

async function getAllNeeds() {
  return [...liveNeeds];
}

async function getOpenNeeds() {
  return liveNeeds.filter(n => n.status === "open");
}

async function updateNeedHeadline(needId, headline) {
  const need = liveNeeds.find(n => n.id === needId);
  if (need) need.headline = headline;
}

async function markNeedFilled(needId) {
  const need = liveNeeds.find(n => n.id === needId);
  if (need) need.status = "filled";
}

async function getAssignment(assignmentId) {
  return liveAssignments.find(a => a.id === assignmentId) || null;
}

async function updateAssignmentStatus(assignmentId, status) {
  const a = liveAssignments.find(a => a.id === assignmentId);
  if (a) a.status = status;
}

async function setVolunteerAvailability(volunteerId, isAvailable) {
  const v = liveVolunteers.find(v => v.id === volunteerId);
  if (v) v.available = isAvailable;
}

async function loadLandingStats() {
  return {
    volunteers: liveVolunteers.filter(v => v.available).length,
    needs:      liveNeeds.filter(n => n.status === "open").length,
    matches:    liveAssignments.filter(a => a.status === "confirmed").length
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
    console.warn("Mock stats error:", e.message);
  }
}

// ── EXPOSE TO WINDOW ─────────────────────────────────

window.subscribeToNeeds         = subscribeToNeeds;
window.subscribeToVolunteers    = subscribeToVolunteers;
window.subscribeToAssignments   = subscribeToAssignments;
window.submitToFirebase         = submitToFirebase;
window.submitNeedToFirebase     = submitNeedToFirebase;
window.getAvailableVolunteers   = getAvailableVolunteers;
window.getVolunteersBySkill     = getVolunteersBySkill;
window.getAllNeeds              = getAllNeeds;
window.getOpenNeeds             = getOpenNeeds;
window.updateNeedHeadline       = updateNeedHeadline;
window.markNeedFilled           = markNeedFilled;
window.submitAssignment         = submitAssignment;
window.getAssignment            = getAssignment;
window.updateAssignmentStatus   = updateAssignmentStatus;
window.setVolunteerAvailability = setVolunteerAvailability;
window.loadLandingStats         = loadLandingStats;

loadStats();

console.log(
  "%c🧪 MOCK MODE — Using local dummy data instead of Firebase",
  "background:#fef3c7;color:#92400e;padding:4px 12px;border-radius:4px;font-weight:bold"
);
