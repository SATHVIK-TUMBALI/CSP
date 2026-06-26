// Application Logic for VPPRS (Village Problem Priority Ranking System)

// --- MOCK DATABASE STATE ---
let state = {
  activePortal: 'welcome', // 'welcome', 'citizen', 'officer'
  activeTab: 'officer-dashboard', // Active tab inside the current portal
  issues: [],
  selectedIssueId: null,
  logs: [],
  isConsolePaused: false,
  simulatedCount: 0,
  
  // Theme state
  theme: 'dark',
  
  // District administration simulation data
  villages: [
    { name: "Pedapadu (Current)", health: 82, activeCount: 7, resolvedCount: 142, primaryIssue: "Drainage Overflow", status: "Good", budget: 0, baseHealth: 82 },
    { name: "Koppaka", health: 72, activeCount: 14, resolvedCount: 98, primaryIssue: "Street Lighting", status: "Needs Attention", budget: 0, baseHealth: 72 },
    { name: "Denduluru", health: 48, activeCount: 29, resolvedCount: 110, primaryIssue: "Contaminated Water", status: "At Risk", budget: 0, baseHealth: 48 },
    { name: "Challapalli", health: 32, activeCount: 42, resolvedCount: 65, primaryIssue: "School Roof Collapse", status: "Critical", budget: 0, baseHealth: 32 },
    { name: "Pedavegi", health: 85, activeCount: 4, resolvedCount: 156, primaryIssue: "Minor Potholes", status: "Good", budget: 0, baseHealth: 85 }
  ],
  budgetPool: 50.0, // In Lakhs
  allocatedBudget: 0.0
};

// Base preloaded complaints representing the initial state
const baseIssues = [
  {
    id: 1,
    title: "Drainage Overflow near Gandhi Statue",
    category: "Sanitation & Drainage",
    count: 84,
    status: "Escalated",
    severity: 10,
    safety: 9,
    age: 4, // days
    popImpact: 9,
    assetImportance: 8,
    verified: true,
    coordinates: [16.6868, 81.1880],
    aiSummary: "Severe drainage blockage near Gandhi Statue causing sewage overflow onto the main bazaar road. Odor pollution is affecting 15 shops. Urgent desiltation of the primary line is required.",
    reports: [
      { sender: "Vijay Kumar", phone: "9848022311", text: "Drainage is fully overflowing near Gandhi statue. Market is smelly.", date: "4 days ago" },
      { sender: "Srinivas Rao", phone: "9440122390", text: "Heavy smell and sewage water on road near Gandhi statue. Please clean.", date: "3 days ago" },
      { sender: "M. Lakshmi", phone: "8125678901", text: "Panchayat drainage blocked near statue. Water entering shops.", date: "1 day ago" }
    ],
    photos: ["https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80"]
  },
  {
    id: 2,
    title: "Contaminated Drinking Water Supply",
    category: "Water Supply",
    count: 52,
    status: "Pending",
    severity: 9,
    safety: 10,
    age: 7,
    popImpact: 8,
    assetImportance: 9,
    verified: false,
    coordinates: [16.6841, 81.1912],
    aiSummary: "Turbid and foul-smelling drinking water reported from Ward 2 overhead reservoir connection. Affecting approximately 80 households. Suspected rust damage in distribution pipe near temple pond.",
    reports: [
      { sender: "G. Appa Rao", phone: "7382912440", text: "Drinking water is coming yellow color and smelling dirty.", date: "7 days ago" },
      { sender: "K. Anuradha", phone: "9989801234", text: "Water pipe leakage mixing with mud. Children getting sick in Ward 2.", date: "5 days ago" }
    ],
    photos: ["https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=400&q=80"]
  },
  {
    id: 3,
    title: "Primary Health Center Roof Damage",
    category: "Healthcare Infrastructure",
    count: 14,
    status: "Verified",
    severity: 8,
    safety: 8,
    age: 2,
    popImpact: 6,
    assetImportance: 10,
    verified: true,
    coordinates: [16.6892, 81.1855],
    aiSummary: "Plaster leakage and concrete structural peeling inside the patient waiting area at the Primary Health Center. Poses structural threat during monsoon. Safety barricades placed.",
    reports: [
      { sender: "Dr. K. Prasad", phone: "9000123456", text: "PHC ceiling plaster fell down today in lobby. Extremely risky for patients.", date: "2 days ago" },
      { sender: "B. Satish", phone: "8885671234", text: "Hospital roof is broken. Water is leaking inside during rain.", date: "1 day ago" }
    ],
    photos: ["https://images.unsplash.com/photo-1516216628859-9bccecab13ca?w=400&q=80"]
  },
  {
    id: 4,
    title: "Severe Potholes near Temple Junction",
    category: "Roads",
    count: 45,
    status: "Pending",
    severity: 6,
    safety: 7,
    age: 12,
    popImpact: 7,
    assetImportance: 6,
    verified: false,
    coordinates: [16.6825, 81.1891],
    aiSummary: "Multiple deep potholes near the main temple crossing causing traffic bottlenecks and skid accidents for two-wheelers. Risk magnified during evening rush hours and rains.",
    reports: [
      { sender: "T. Satyanarayana", phone: "9490123567", text: "Huge pothole at temple road crossing. My bike skid yesterday.", date: "12 days ago" },
      { sender: "P. Rajesh", phone: "8008123456", text: "Temple junction road is completely damaged. Big pits causing traffic blocks.", date: "10 days ago" }
    ],
    photos: ["https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=400&q=80"]
  },
  {
    id: 5,
    title: "Broken Streetlights in Ward 3 Dark Zone",
    category: "Street Lighting",
    count: 18,
    status: "Pending",
    severity: 5,
    safety: 6,
    age: 25,
    popImpact: 5,
    assetImportance: 4,
    verified: false,
    coordinates: [16.6811, 81.1925],
    aiSummary: "Four contiguous non-functional street lamps along the Ward 3 lane creating a dark zone. Security hazard reported by female residents. Grid repair pending.",
    reports: [
      { sender: "S. Adilakshmi", phone: "9177123987", text: "Street lights not working near school street in Ward 3. Completely dark at night.", date: "25 days ago" }
    ],
    photos: ["https://images.unsplash.com/photo-1509024644558-2f56ce76c490?w=400&q=80"]
  },
  {
    id: 6,
    title: "Zilla Parishad High School Wall Cracks",
    category: "Education Infrastructure",
    count: 8,
    status: "Pending",
    severity: 4,
    safety: 5,
    age: 30,
    popImpact: 4,
    assetImportance: 10,
    verified: false,
    coordinates: [16.6877, 81.1941],
    aiSummary: "Longitudinal cracks on the school outer boundary wall. The structural engineer report suggests minor masonry foundation shifts but no immediate room collapse hazard.",
    reports: [
      { sender: "V. Ramya (Teacher)", phone: "9494567890", text: "High school compound wall is showing large cracks. Children play nearby.", date: "30 days ago" }
    ],
    photos: ["https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80"]
  },
  {
    id: 7,
    title: "Broken Benches in Panchayat Office Garden",
    category: "Sanitation & Drainage",
    count: 2,
    status: "Pending",
    severity: 2,
    safety: 2,
    age: 15,
    popImpact: 2,
    assetImportance: 2,
    verified: false,
    coordinates: [16.6852, 81.1899],
    aiSummary: "Two concrete benches cracked and collapsed inside the secretariat public lawn. Basic utility issue with no major safety or structural implications.",
    reports: [
      { sender: "K. Srinivas", phone: "7013456789", text: "Secretariat park benches are broken. Nowhere to sit.", date: "15 days ago" }
    ],
    photos: ["https://images.unsplash.com/photo-1516216628859-9bccecab13ca?w=400&q=80"]
  }
];

// --- MAP VARIABLES ---
let gisMap = null;
let citizenMap = null;
let detailMap = null;
let mapMarkers = [];
let citizenMarker = null;
let officerRegisterMap = null;
let officerRegisterMarker = null;

// --- CHART VARIABLES ---
let categoryChart = null;
let trendChart = null;
let resolutionChart = null;

// --- PRIORITY SCORE FORMULA ---
function calculatePriorityScore(issue) {
  let countFactor = 0;
  if (issue.count >= 70) countFactor = 10;
  else if (issue.count >= 40) countFactor = 8;
  else if (issue.count >= 20) countFactor = 6;
  else if (issue.count >= 10) countFactor = 4;
  else countFactor = 2;

  let ageFactor = 0;
  if (issue.age >= 30) ageFactor = 10;
  else if (issue.age >= 15) ageFactor = 8;
  else if (issue.age >= 7) ageFactor = 6;
  else if (issue.age >= 3) ageFactor = 4;
  else ageFactor = 2;

  const verifyFactor = issue.verified ? 10 : 0;

  // Exact Weighted Formula
  const rawScore = 
    (issue.severity * 0.30) + 
    (issue.safety * 0.25) + 
    (countFactor * 0.15) + 
    (ageFactor * 0.10) + 
    (issue.popImpact * 0.10) + 
    (issue.assetImportance * 0.05) + 
    (verifyFactor * 0.05);

  return Math.round(rawScore * 10);
}

// Get Badge Classes
function getScoreClass(score) {
  if (score >= 90) return 'critical';
  if (score >= 75) return 'high';
  if (score >= 50) return 'medium';
  return 'low';
}

function getCategoryBadgeClass(category) {
  switch (category) {
    case 'Roads': return 'badge-roads';
    case 'Water Supply': return 'badge-water';
    case 'Sanitation & Drainage': return 'badge-sanitation';
    case 'Street Lighting': return 'badge-streetlights';
    case 'Education Infrastructure': return 'badge-education';
    case 'Healthcare Infrastructure': return 'badge-healthcare';
    default: return 'badge-outline';
  }
}

// Calculate composite Village Health Score
function calculateVillageHealthScore() {
  const categories = {
    "Roads": { weight: 0.20, maxPenalty: 35, penaltySum: 0 },
    "Water Supply": { weight: 0.20, maxPenalty: 35, penaltySum: 0 },
    "Sanitation & Drainage": { weight: 0.20, maxPenalty: 35, penaltySum: 0 },
    "Street Lighting": { weight: 0.10, maxPenalty: 25, penaltySum: 0 },
    "Education Infrastructure": { weight: 0.15, maxPenalty: 30, penaltySum: 0 },
    "Healthcare Infrastructure": { weight: 0.15, maxPenalty: 30, penaltySum: 0 }
  };

  state.issues.forEach(issue => {
    if (issue.status !== 'Resolved' && categories[issue.category]) {
      categories[issue.category].penaltySum += (issue.priority / 100) * 12;
    }
  });

  let totalPenalty = 0;
  for (const cat in categories) {
    const c = categories[cat];
    const categoryPenalty = Math.min(c.maxPenalty, c.penaltySum) * c.weight;
    totalPenalty += categoryPenalty;
  }

  const calculatedHealth = Math.max(10, Math.round(100 - totalPenalty));
  state.villages[0].health = calculatedHealth;
  state.villages[0].activeCount = state.issues.filter(i => i.status !== 'Resolved').length;

  return calculatedHealth;
}

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
  resetDatabaseState();
  
  // Set up Welcome Portal landing triggers
  setupPortalSelection();
  
  // Tab Routing inside both citizen and officer view shells
  setupNavigation();
  
  // Theme Toggle
  setupTheme();
  
  // Citizen Forms
  setupCitizenForm();
  
  // Officer Forms
  setupOfficerForm();

  // Console Logs Setup
  setupConsoleLogs();

  // Area Details Modal Setup
  setupAreaModal();

  // Hash-based Routing
  handleHashChange();
  window.addEventListener("hashchange", handleHashChange);
});

// Setup portal selector landing page routing
function setupPortalSelection() {
  // Click Citizen card
  document.getElementById("btn-select-citizen").addEventListener("click", () => {
    window.location.hash = '#/citizen/submit';
  });

  // Click Officer card -> show login form
  document.getElementById("btn-select-officer").addEventListener("click", () => {
    window.location.hash = '#/officer/login';
  });

  // Back to Selection
  document.getElementById("btn-back-to-portals").addEventListener("click", () => {
    window.location.hash = '#/welcome';
  });

  // Submit Login eKYC
  document.getElementById("officer-login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    
    const loader = document.getElementById("login-loader");
    loader.classList.remove("hidden");
    
    // Simulate UIDAI Secure verification (eKYC biometrics check)
    setTimeout(() => {
      loader.classList.add("hidden");
      window.location.hash = '#/officer/dashboard';
      addLog("Officer credentials authenticated. eKYC session token generated successfully.", "success");
      showNotificationToast("Authentication Successful", "Logged in as Officer Rama Rao.", "success");
    }, 1200);
  });
}

// Global exit portal routing hook
window.exitPortal = function() {
  window.location.hash = '#/welcome';
  addLog("Logged out of the current portal. Session ended.", "info");
};

// Reset mockup database back to pre-seeded state
function resetDatabaseState() {
  state.issues = JSON.parse(JSON.stringify(baseIssues));
  state.issues.forEach(issue => {
    issue.priority = calculatePriorityScore(issue);
  });
  sortIssues();
  
  state.selectedIssueId = state.issues[0].id;
  calculateVillageHealthScore();
  
  addLog("Database reset. Loaded 7 issues with 224 aggregated reports.", "system");
}

function sortIssues() {
  state.issues.sort((a, b) => b.priority - a.priority);
}

// Sidebar sub-tab navigation handlers using Location Hash
function setupNavigation() {
  const navItems = document.querySelectorAll(".nav-item");
  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const target = item.getAttribute("data-target");
      const portal = target.split('-')[0];
      const tabName = target.replace(`${portal}-`, '');
      window.location.hash = `#/${portal}/${tabName}`;
    });
  });
}

// Hash routing handler
function handleHashChange() {
  const hash = window.location.hash || '#/welcome';
  
  const welcome = document.getElementById("welcome-view");
  const citizenPortal = document.getElementById("citizen-portal");
  const officerPortal = document.getElementById("officer-portal");
  const portalChoices = document.getElementById("portal-choices");
  const loginCard = document.getElementById("login-card");

  if (hash === '#/welcome' || hash === '') {
    state.activePortal = 'welcome';
    welcome.classList.remove("hidden");
    citizenPortal.classList.add("hidden");
    officerPortal.classList.add("hidden");
    portalChoices.classList.remove("hidden");
    loginCard.classList.add("hidden");
  } else if (hash === '#/officer/login') {
    state.activePortal = 'welcome';
    welcome.classList.remove("hidden");
    citizenPortal.classList.add("hidden");
    officerPortal.classList.add("hidden");
    portalChoices.classList.add("hidden");
    loginCard.classList.remove("hidden");
  } else if (hash.startsWith('#/citizen/')) {
    state.activePortal = 'citizen';
    welcome.classList.add("hidden");
    citizenPortal.classList.remove("hidden");
    officerPortal.classList.add("hidden");
    
    const tabName = hash.replace('#/citizen/', '');
    activateTab('citizen', `citizen-${tabName}`);
  } else if (hash.startsWith('#/officer/')) {
    state.activePortal = 'officer';
    welcome.classList.add("hidden");
    citizenPortal.classList.add("hidden");
    officerPortal.classList.remove("hidden");
    
    const tabName = hash.replace('#/officer/', '');
    activateTab('officer', `officer-${tabName}`);
  }
}

// Tab activation logic
function activateTab(portal, target) {
  state.activeTab = target;
  
  // Highlight sidebar item
  const navItems = document.querySelectorAll(`#${portal}-portal .nav-item`);
  navItems.forEach(item => {
    if (item.getAttribute("data-target") === target) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Toggle view container
  const views = document.querySelectorAll(`#${portal}-portal .app-view`);
  views.forEach(v => {
    if (v.id === `${target}-view`) {
      v.classList.add("active");
    } else {
      v.classList.remove("active");
    }
  });

  // Run view-specific initialization logic
  if (target === 'officer-analytics') {
    setTimeout(() => {
      if (!gisMap) {
        initGisMap();
      } else {
        gisMap.invalidateSize();
      }
      updateAnalyticsCharts();
      renderMapMarkers();
    }, 100);
  } else if (target === 'citizen-submit') {
    setTimeout(() => {
      if (!citizenMap) {
        initCitizenMap();
      } else {
        citizenMap.invalidateSize();
      }
    }, 100);
  } else if (target === 'citizen-transparency') {
    renderCitizenTransparency();
  } else if (target === 'officer-district') {
    renderLeaderboard();
  } else if (target === 'officer-register') {
    setTimeout(() => {
      if (!officerRegisterMap) {
        initOfficerRegisterMap();
      } else {
        officerRegisterMap.invalidateSize();
      }
    }, 100);
  }

  updateDashboardViews();
}

function setupTheme() {
  const toggleCheckbox = document.getElementById("checkbox");
  toggleCheckbox.addEventListener("change", (e) => {
    if (e.target.checked) {
      document.documentElement.setAttribute("data-theme", "dark");
      state.theme = 'dark';
      addLog("Theme switched to DARK mode", "info");
    } else {
      document.documentElement.setAttribute("data-theme", "light");
      state.theme = 'light';
      addLog("Theme switched to LIGHT mode", "info");
    }
    if (categoryChart) updateChartsTheme();
  });
}

// Floating Deck controller
// Console Logs Setup
function setupConsoleLogs() {
  const clearBtn = document.getElementById("clear-console-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      document.getElementById("logs-console").innerHTML = "";
      addLog("Console log history cleared.", "system");
    });
  }

  const pauseBtn = document.getElementById("pause-console-btn");
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      state.isConsolePaused = !state.isConsolePaused;
      if (state.isConsolePaused) {
        pauseBtn.innerHTML = '<i class="fa-solid fa-play"></i> Resume Stream';
        addLog("Console streaming paused.", "warning");
      } else {
        pauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i> Pause Stream';
        addLog("Console streaming resumed.", "system");
      }
    });
  }
}

// --- RENDER FUNCTIONS FOR OFFICER AND CITIZEN DASHBOARD ---
function updateDashboardViews() {
  const health = calculateVillageHealthScore();
  const unresolvedCount = state.issues.filter(i => i.status !== 'Resolved').length;
  const resolvedCount = state.issues.filter(i => i.status === 'Resolved').length;

  // Sync double header scores
  document.getElementById("citizen-health-val").textContent = health;
  document.getElementById("officer-health-val").textContent = health;
  
  document.getElementById("stats-unresolved").textContent = unresolvedCount;
  document.getElementById("stats-resolved").textContent = resolvedCount;

  // Update header gauge circular fills
  ['citizen-health', 'officer-health'].forEach(id => {
    const gauge = document.getElementById(`${id}-gauge`);
    const statusTxt = document.getElementById(`${id}-status`);
    const container = gauge.closest(".circular-chart");
    
    container.className = "circular-chart"; // Reset colors
    gauge.setAttribute("stroke-dasharray", `${health}, 100`);

    if (health >= 82) {
      container.classList.add("green");
      statusTxt.textContent = "Good";
      statusTxt.className = "status-text text-emerald";
    } else if (health >= 56) {
      container.classList.add("amber");
      statusTxt.textContent = "Needs Attention";
      statusTxt.className = "status-text text-amber";
    } else {
      container.classList.add("rose");
      statusTxt.textContent = "At Risk";
      statusTxt.className = "status-text text-rose";
    }
  });

  // Officer counters
  const criticalCount = state.issues.filter(i => i.priority >= 90 && i.status !== 'Resolved').length;
  document.getElementById("card-critical").textContent = criticalCount;
  
  let rawCountSum = 0;
  state.issues.forEach(i => rawCountSum += i.count);
  document.getElementById("card-merged").textContent = Math.max(0, rawCountSum - state.issues.length);
  document.getElementById("card-citizens").textContent = rawCountSum;

  renderRankedList();
  
  // Sync Citizen Transparency page if active
  if (state.activePortal === 'citizen' && state.activeTab === 'citizen-transparency') {
    renderCitizenTransparency();
  }
}

// OFFICER PANEL: RANKED PROBLEMLIST
function renderRankedList() {
  const container = document.getElementById("ranked-issues-container");
  if (!container) return; // Not logged in as officer

  const searchVal = document.getElementById("issue-search").value.toLowerCase();
  const categoryFilter = document.getElementById("filter-category").value;
  const statusFilter = document.getElementById("filter-status").value;

  container.innerHTML = "";

  const filteredIssues = state.issues.filter(issue => {
    const matchesSearch = issue.title.toLowerCase().includes(searchVal) || issue.aiSummary.toLowerCase().includes(searchVal);
    const matchesCategory = categoryFilter === 'All' || issue.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || issue.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  if (filteredIssues.length === 0) {
    container.innerHTML = `
      <div style="padding: 30px; text-align: center; color: var(--text-muted);">
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 32px; margin-bottom: 8px;"></i>
        <p>No issues match the active filter criteria.</p>
      </div>
    `;
    return;
  }

  filteredIssues.forEach((issue, index) => {
    const item = document.createElement("div");
    item.className = `list-item ${state.selectedIssueId === issue.id ? 'selected' : ''}`;
    item.setAttribute("data-id", issue.id);

    const scoreClass = getScoreClass(issue.priority);
    const catClass = getCategoryBadgeClass(issue.category);

    item.innerHTML = `
      <div class="card-rank">#${index + 1}</div>
      <div class="card-content-main">
        <div class="card-meta-row">
          <span class="badge ${catClass}">${issue.category}</span>
          <span class="card-reports"><i class="fa-solid fa-comments"></i> ${issue.count} Reports</span>
        </div>
        <h4 class="card-title">${issue.title}</h4>
        <p class="card-summary">${issue.aiSummary}</p>
      </div>
      <div class="card-badges-right">
        <span class="score-badge ${scoreClass}">${issue.priority}/100</span>
        <span class="badge-status ${issue.status.toLowerCase()}">${issue.status}</span>
      </div>
    `;

    item.addEventListener("click", () => {
      selectIssue(issue.id);
    });

    container.appendChild(item);
  });

  if (state.selectedIssueId) {
    renderDetailPane();
  }
}

// Binds search and filter changes in Officer Panel
setTimeout(() => {
  const searchInput = document.getElementById("issue-search");
  if (searchInput) {
    searchInput.addEventListener("input", renderRankedList);
    document.getElementById("filter-category").addEventListener("change", renderRankedList);
    document.getElementById("filter-status").addEventListener("change", renderRankedList);
  }
}, 200);

function selectIssue(id) {
  state.selectedIssueId = id;
  const items = document.querySelectorAll(".list-item");
  items.forEach(item => {
    if (parseInt(item.getAttribute("data-id")) === id) {
      item.classList.add("selected");
    } else {
      item.classList.remove("selected");
    }
  });

  renderDetailPane();
}

// OFFICER PANEL DETAIL DRAWER (Secure details)
function renderDetailPane() {
  const placeholder = document.getElementById("detail-placeholder");
  const pane = document.getElementById("detail-pane");
  if (!pane) return;

  const issue = state.issues.find(i => i.id === state.selectedIssueId);
  if (!issue) {
    placeholder.classList.remove("hidden");
    pane.classList.add("hidden");
    return;
  }

  placeholder.classList.add("hidden");
  pane.classList.remove("hidden");

  const scoreClass = getScoreClass(issue.priority);
  const verifyBtnText = issue.verified ? '<i class="fa-solid fa-user-check"></i> Field Verified' : '<i class="fa-solid fa-circle-check"></i> Verify Issue';
  const verifyBtnClass = issue.verified ? 'btn-outline' : 'btn-primary';
  const resolveBtnDisabled = issue.status === 'Resolved' ? 'disabled' : '';

  pane.innerHTML = `
    <div class="detail-pane-header">
      <div class="detail-meta-row">
        <span class="badge ${getCategoryBadgeClass(issue.category)}">${issue.category}</span>
        <span class="badge-status ${issue.status.toLowerCase()}">${issue.status}</span>
      </div>
      <h3>${issue.title}</h3>
      <div class="detail-sub-row">
        <span><i class="fa-solid fa-people-line"></i> ${issue.count} reports</span>
        <span><i class="fa-solid fa-hourglass-half"></i> Active ${issue.age} days</span>
        <span><i class="fa-solid fa-location-dot"></i> GPS [${issue.coordinates[0].toFixed(4)}, ${issue.coordinates[1].toFixed(4)}]</span>
      </div>
    </div>

    <div class="detail-pane-body">
      <div>
        <div class="detail-section-title">AI Summary (Mistral-7B)</div>
        <div class="ai-summary-box">
          <div class="summary-header">
            <i class="fa-solid fa-brain"></i>
            <span>CONCISE OFFICER BRIEF</span>
          </div>
          <p>"${issue.aiSummary}"</p>
        </div>
      </div>

      <div>
        <div class="detail-section-title">Priority Score Matrix (${issue.priority}/100)</div>
        <div class="scores-breakdown-grid">
          <div class="score-factor-item">
            <span>Severity (30%):</span>
            <strong class="text-rose">${issue.severity}/10</strong>
          </div>
          <div class="score-factor-item">
            <span>Safety Risk (25%):</span>
            <strong class="text-amber">${issue.safety}/10</strong>
          </div>
          <div class="score-factor-item">
            <span>Citizen Count (15%):</span>
            <strong>${issue.count} reps</strong>
          </div>
          <div class="score-factor-item">
            <span>Age Factor (10%):</span>
            <strong>${issue.age} days</strong>
          </div>
          <div class="score-factor-item">
            <span>Pop. Impact (10%):</span>
            <strong>${issue.popImpact}/10</strong>
          </div>
          <div class="score-factor-item">
            <span>Asset Rank (5%):</span>
            <strong>${issue.assetImportance}/10</strong>
          </div>
          <div class="score-factor-item" style="grid-column: span 2;">
            <span>Officer Field Verification (5%):</span>
            <strong class="${issue.verified ? 'text-emerald' : 'text-muted'}">${issue.verified ? 'Verified (+5 Pts)' : 'Not Verified (+0)'}</strong>
          </div>
        </div>
      </div>

      <div>
        <div class="detail-section-title">Spatial Hotspot Map</div>
        <div class="detail-map-wrapper">
          <div id="detail-pane-map" class="detail-map"></div>
        </div>
      </div>

      <div>
        <div class="detail-section-title">Citizen Evidence Photos (${issue.photos.length})</div>
        <div class="evidence-gallery">
          ${issue.photos.map((p, idx) => `
            <div class="evidence-thumb-wrapper">
              <img src="${p}" alt="Evidence ${idx + 1}" onclick="window.open('${p}', '_blank')">
              <div class="photo-overlay">Report Photo #${idx + 1}</div>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- SENSITIVE CITIZEN REPORT FEED (Secure to Officer Portal) -->
      <div>
        <div class="detail-section-title">Aggregated Reports (${issue.reports.length} loaded) - Officer View</div>
        <div class="raw-reports-list">
          ${issue.reports.map(r => `
            <div class="raw-report-card">
              <div class="raw-report-meta">
                <strong>${r.sender} (${r.phone.substring(0,4)}***${r.phone.substring(7)})</strong>
                <span>${r.date}</span>
              </div>
              <p>"${r.text}"</p>
            </div>
          `).join('')}
        </div>
      </div>

    </div>

    <div class="detail-action-bar">
      <button class="btn ${verifyBtnClass}" id="btn-detail-verify" style="flex-grow: 1;">
        ${verifyBtnText}
      </button>
      <button class="btn btn-outline" id="btn-detail-escalate" ${issue.status === 'Escalated' ? 'disabled' : ''}>
        <i class="fa-solid fa-share-from-square text-rose"></i> Escalate
      </button>
      <button class="btn btn-emerald" id="btn-detail-resolve" ${resolveBtnDisabled} style="flex-grow: 1;">
        <i class="fa-solid fa-clipboard-check"></i> Mark Resolved
      </button>
    </div>
  `;

  setTimeout(() => {
    mountDetailMap(issue.coordinates, scoreClass, issue.title);
  }, 50);

  document.getElementById("btn-detail-verify").addEventListener("click", () => {
    verifyIssue(issue.id);
  });
  document.getElementById("btn-detail-escalate").addEventListener("click", () => {
    escalateIssue(issue.id);
  });
  document.getElementById("btn-detail-resolve").addEventListener("click", () => {
    resolveIssue(issue.id);
  });
}

function verifyIssue(id) {
  const issue = state.issues.find(i => i.id === id);
  if (!issue) return;

  if (issue.verified) {
    showNotificationToast("Already Verified", "This complaint is already field-verified by you.", "info");
    return;
  }

  issue.verified = true;
  issue.status = 'Verified';
  issue.priority = calculatePriorityScore(issue);
  sortIssues();
  updateDashboardViews();
  addLog(`Secretariat Officer verified Issue #${issue.id} in field. Priority score recalculated to ${issue.priority}.`, "success");
  showNotificationToast("Complaint Verified", "Officer confirmation logged. Priority score recalculated.", "success");
}

function escalateIssue(id) {
  const issue = state.issues.find(i => i.id === id);
  if (!issue) return;

  issue.status = 'Escalated';
  issue.priority = Math.min(100, issue.priority + 8);
  sortIssues();
  updateDashboardViews();
  addLog(`Issue #${issue.id} ESCALATED to Mandal Development Officer (MDO) by Secretariat Officer.`, "critical");
  showNotificationToast("Escalated to MDO", "Issue details dispatched to higher officials portal.", "warning");
}

function resolveIssue(id) {
  const issue = state.issues.find(i => i.id === id);
  if (!issue) return;

  issue.status = 'Resolved';
  issue.age = 0;
  sortIssues();
  updateDashboardViews();
  addLog(`Issue #${issue.id} resolved. Auto-notifying ${issue.count} citizens via SMS.`, "success");
  showNotificationToast("Issue Resolved", `Closed issue. ${issue.count} SMS notifications sent.`, "success");
}


// ================= PUBLIC TRANSPARENCY RENDERER =================
function renderCitizenTransparency() {
  const health = calculateVillageHealthScore();
  
  // Render Large health score card indicators
  document.getElementById("large-health-val").textContent = health;
  const largeGauge = document.getElementById("large-health-gauge");
  largeGauge.setAttribute("stroke-dasharray", `${health}, 100`);
  
  const largeBadge = document.getElementById("large-health-status-badge");
  const largeChart = document.getElementById("large-health-chart");
  largeChart.className = "circular-chart"; // Reset

  if (health >= 82) {
    largeChart.classList.add("green");
    largeBadge.textContent = "GOOD SERVICE HEALTH";
    largeBadge.style.backgroundColor = "var(--emerald-tint)";
    largeBadge.style.color = "var(--emerald)";
  } else if (health >= 56) {
    largeChart.classList.add("amber");
    largeBadge.textContent = "NEEDS ATTENTION STATUS";
    largeBadge.style.backgroundColor = "var(--amber-tint)";
    largeBadge.style.color = "var(--amber)";
  } else {
    largeChart.classList.add("rose");
    largeBadge.textContent = "CRITICAL / AT RISK STATE";
    largeBadge.style.backgroundColor = "var(--rose-tint)";
    largeBadge.style.color = "var(--rose)";
  }

  // Render Infrastructure Category status progress bars
  // Base category score starts at 100, and is reduced by active issue priority penalties
  const categoryContainer = document.getElementById("citizen-category-list");
  if (categoryContainer) {
    categoryContainer.innerHTML = "";

    const categories = [
      { name: "Roads", icon: "fa-road", weight: 0.20 },
      { name: "Water Supply", icon: "fa-faucet-drip", weight: 0.20 },
      { name: "Sanitation & Drainage", icon: "fa-trash-can", weight: 0.20 },
      { name: "Street Lighting", icon: "fa-lightbulb", weight: 0.10 },
      { name: "Education Infrastructure", icon: "fa-school", weight: 0.15 },
      { name: "Healthcare Infrastructure", icon: "fa-hospital", weight: 0.15 }
    ];

    categories.forEach(cat => {
      let penaltySum = 0;
      state.issues.forEach(i => {
        if (i.category === cat.name && i.status !== 'Resolved') {
          penaltySum += (i.priority / 100) * 40; // Penalty scaling
        }
      });

      const score = Math.max(10, Math.round(100 - penaltySum));
      let scoreColor = "var(--emerald)";
      if (score < 56) scoreColor = "var(--rose)";
      else if (score < 82) scoreColor = "var(--amber)";

      const catEl = document.createElement("div");
      catEl.className = "cat-breakdown-item";
      catEl.innerHTML = `
        <div class="cat-breakdown-meta">
          <span><i class="fa-solid ${cat.icon}" style="color: ${scoreColor}; margin-right: 6px;"></i> ${cat.name}</span>
          <span style="font-weight: 700; color: ${scoreColor}">${score}/100</span>
        </div>
        <div class="cat-breakdown-bar">
          <div class="cat-breakdown-fill" style="width: ${score}%; background-color: ${scoreColor}"></div>
        </div>
      `;
      categoryContainer.appendChild(catEl);
    });
  }

  // Render Public Transparency Issues Feed (No sensitive citizen PII shown!)
  const publicFeed = document.getElementById("public-issues-list-container");
  if (publicFeed) {
    publicFeed.innerHTML = "";

    const activeIssues = state.issues.filter(issue => issue.status !== 'Resolved');

    if (activeIssues.length === 0) {
      publicFeed.innerHTML = `
        <div style="padding: 30px; text-align: center; color: var(--text-muted);">
          <i class="fa-solid fa-check-double text-emerald" style="font-size: 32px; margin-bottom: 8px;"></i>
          <p>No active public problems in Pedapadu village. Excellent!</p>
        </div>
      `;
      return;
    }

    activeIssues.forEach(issue => {
      const item = document.createElement("div");
      item.className = "transparency-item";

      const catClass = getCategoryBadgeClass(issue.category);

      item.innerHTML = `
        <div class="problem-meta">
          <h4>${issue.title}</h4>
          <p style="font-size: 11px;">AI summary: "${issue.aiSummary}"</p>
        </div>
        <div>
          <span class="badge ${catClass}">${issue.category}</span>
        </div>
        <div style="font-weight: 600; text-align: center;">${issue.count} reports</div>
        <div>
          <span class="badge-status ${issue.status.toLowerCase()}">${issue.status}</span>
        </div>
      `;
      publicFeed.appendChild(item);
    });
  }
}


// --- CUSTOM ALERTS TOAST ---
function showNotificationToast(title, body, type = 'info') {
  const toast = document.createElement("div");
  toast.className = `custom-toast ${type}`;
  toast.innerHTML = `
    <div class="toast-header">
      <i class="fa-solid ${type === 'success' ? 'fa-circle-check text-emerald' : type === 'warning' ? 'fa-triangle-exclamation text-amber' : 'fa-circle-info text-blue'}"></i>
      <strong>${title}</strong>
    </div>
    <div class="toast-body">${body}</div>
  `;
  
  toast.style.position = 'fixed';
  toast.style.bottom = '20px';
  toast.style.left = '20px';
  toast.style.zIndex = '9999';
  toast.style.padding = '12px 18px';
  toast.style.borderRadius = '8px';
  toast.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
  toast.style.minWidth = '280px';
  
  if (state.theme === 'dark') {
    toast.style.backgroundColor = '#151c2e';
    toast.style.border = '1px solid #212c49';
    toast.style.color = '#fff';
  } else {
    toast.style.backgroundColor = '#fff';
    toast.style.border = '1px solid #e2e8f0';
    toast.style.color = '#1f2937';
  }

  document.body.appendChild(toast);

  toast.style.transform = 'translateY(100px)';
  toast.style.opacity = '0';
  toast.style.transition = 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)';
  
  setTimeout(() => {
    toast.style.transform = 'translateY(0)';
    toast.style.opacity = '1';
  }, 10);

  setTimeout(() => {
    toast.style.transform = 'translateY(-20px)';
    toast.style.opacity = '0';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 4000);
}

// Scrolling logs
function addLog(text, level = 'info') {
  if (state.isConsolePaused) return;

  const consoleBody = document.getElementById("logs-console");
  if (!consoleBody) return;

  const now = new Date();
  const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

  const line = document.createElement("div");
  line.className = `log-line ${level}`;
  line.innerHTML = `<span class="timestamp">[${timeStr}]</span> <span class="log-txt">${text}</span>`;
  
  consoleBody.appendChild(line);
  consoleBody.scrollTop = consoleBody.scrollHeight;

  const feed = document.getElementById("simulation-event-feed");
  if (feed) {
    const feedItem = document.createElement("div");
    feedItem.className = `feed-item ${level}`;
    feedItem.innerHTML = `<span class="time">${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}</span> <p>${text}</p>`;
    feed.prepend(feedItem);
    
    if (feed.children.length > 20) {
      feed.lastElementChild.remove();
    }
  }
}

// --- MAP ATTACHMENTS ---
function detectUserLocation() {
  const detectBtn = document.getElementById("btn-detect-gps");
  if (detectBtn) {
    detectBtn.disabled = true;
    detectBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin text-blue"></i> Detecting...';
  }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        // Update map position and marker
        if (citizenMap) {
          citizenMap.setView([lat, lng], 16);
          setCitizenCoordinates(lat, lng);
          addLog(`GPS location detected successfully: [${lat.toFixed(5)}, ${lng.toFixed(5)}]`, "success");
          showNotificationToast("Location Detected", "Geotagged coordinates updated automatically.", "success");
        }
        
        if (detectBtn) {
          detectBtn.disabled = false;
          detectBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs text-blue"></i> Detect My Location';
        }
      },
      (error) => {
        addLog(`Location detection failed: ${error.message}. Keeping default Pedapadu coordinates.`, "warning");
        showNotificationToast("Location Failed", "Could not retrieve GPS coordinates. Defaulting to Eluru region.", "warning");
        
        if (detectBtn) {
          detectBtn.disabled = false;
          detectBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs text-blue"></i> Detect My Location';
        }
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  } else {
    addLog("Geolocation is not supported by this browser.", "warning");
    showNotificationToast("GPS Unsupported", "Geolocation is not supported by your browser.", "warning");
    if (detectBtn) {
      detectBtn.disabled = false;
      detectBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs text-blue"></i> Detect My Location';
    }
  }
}

function initGisMap() {
  gisMap = L.map('analytics-gis-map', {
    center: [16.6854, 81.1895],
    zoom: 15,
    zoomControl: false
  });
  
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CartoDB'
  }).addTo(gisMap);

  L.control.zoom({ position: 'bottomright' }).addTo(gisMap);
  renderMapMarkers();
}

function initCitizenMap() {
  citizenMap = L.map('citizen-map', {
    center: [16.6854, 81.1895],
    zoom: 15,
    zoomControl: false
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CartoDB'
  }).addTo(citizenMap);

  citizenMap.on('click', (e) => {
    const { lat, lng } = e.latlng;
    setCitizenCoordinates(lat, lng);
  });

  citizenMarker = L.marker([16.6854, 81.1895], { draggable: true }).addTo(citizenMap);
  citizenMarker.on('dragend', () => {
    const pos = citizenMarker.getLatLng();
    setCitizenCoordinates(pos.lat, pos.lng);
  });

  // Bind GPS detect button
  const detectBtn = document.getElementById("btn-detect-gps");
  if (detectBtn) {
    detectBtn.addEventListener("click", detectUserLocation);
  }

  // Attempt automatic geolocation on initialization
  detectUserLocation();
}

function setCitizenCoordinates(lat, lng) {
  document.getElementById("selected-lat").textContent = lat.toFixed(5);
  document.getElementById("selected-lng").textContent = lng.toFixed(5);
  if (citizenMarker) {
    citizenMarker.setLatLng([lat, lng]);
  }
  addLog(`Map coordinate selection updated: [${lat.toFixed(5)}, ${lng.toFixed(5)}]`, "info");
}

function mountDetailMap(coords, scoreClass, title) {
  const mapContainer = document.getElementById("detail-pane-map");
  if (!mapContainer) return;

  if (detailMap) {
    detailMap.remove();
    detailMap = null;
  }

  detailMap = L.map('detail-pane-map', {
    center: coords,
    zoom: 16,
    zoomControl: false,
    attributionControl: false
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png').addTo(detailMap);

  let color = '#10b981';
  if (scoreClass === 'critical') color = '#f43f5e';
  else if (scoreClass === 'high') color = '#f97316';
  else if (scoreClass === 'medium') color = '#f59e0b';

  const icon = L.divIcon({
    className: 'custom-div-icon',
    html: `<div style="background-color: ${color}; width: 14px; height: 14px; border: 2px solid white; border-radius: 50%; box-shadow: 0 0 10px ${color}"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });

  L.marker(coords, { icon }).addTo(detailMap);
}

function renderMapMarkers() {
  if (!gisMap) return;

  mapMarkers.forEach(m => gisMap.removeLayer(m));
  mapMarkers = [];

  state.issues.forEach(issue => {
    if (issue.status === 'Resolved') return;

    let color = '#10b981';
    const scoreClass = getScoreClass(issue.priority);
    if (scoreClass === 'critical') color = '#f43f5e';
    else if (scoreClass === 'high') color = '#f97316';
    else if (scoreClass === 'medium') color = '#f59e0b';

    const divIcon = L.divIcon({
      className: 'pulse-marker-wrapper',
      html: `
        <div class="marker-pulse-ring" style="border-color: ${color}"></div>
        <div class="marker-dot" style="background-color: ${color}"></div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    const marker = L.marker(issue.coordinates, { icon: divIcon }).addTo(gisMap);
    
    marker.bindPopup(`
      <div style="font-family: sans-serif; padding: 4px; color: var(--text-dark);">
        <strong style="font-size:12px;">${issue.title}</strong><br>
        <span style="font-size:10px; color:#666;">${issue.category} | Reports: ${issue.count}</span><br>
        <span style="font-weight:bold; font-size:11px; color:${color}">Score: ${issue.priority}/100</span><br>
        <button style="margin-top:6px; padding:3px 6px; font-size:10px; cursor:pointer;" onclick="viewFromMap(${issue.id})">Open Dashboard Detail</button>
      </div>
    `);

    mapMarkers.push(marker);
  });
}

window.viewFromMap = function(id) {
  document.querySelector('#officer-portal .nav-item[data-target="officer-dashboard"]').click();
  selectIssue(id);
};


// --- CHARTS & ANALYTICS ---
function initCharts() {
  const isLight = state.theme === 'light';
  const textCol = isLight ? '#4b5563' : '#9ca3af';
  const gridCol = isLight ? '#e5e7eb' : '#212c49';

  const ctxCat = document.getElementById('categoryChart').getContext('2d');
  categoryChart = new Chart(ctxCat, {
    type: 'doughnut',
    data: {
      labels: ['Roads', 'Water', 'Sanitation', 'Lighting', 'Education', 'Healthcare'],
      datasets: [{
        data: [1, 1, 2, 1, 1, 1],
        backgroundColor: ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#a855f7', '#ec4899'],
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'right',
          labels: { color: textCol, font: { family: 'Inter', size: 10 } }
        }
      }
    }
  });

  const ctxTrend = document.getElementById('trendChart').getContext('2d');
  trendChart = new Chart(ctxTrend, {
    type: 'line',
    data: {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6'],
      datasets: [{
        label: 'Weekly Complaints Ingested',
        data: [25, 42, 38, 55, 68, 84],
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridCol }, ticks: { color: textCol, font: { size: 9 } } },
        y: { grid: { color: gridCol }, ticks: { color: textCol, font: { size: 9 } } }
      }
    }
  });

  const ctxRes = document.getElementById('resolutionChart').getContext('2d');
  resolutionChart = new Chart(ctxRes, {
    type: 'bar',
    data: {
      labels: ['Roads', 'Water', 'Sanitation', 'Lighting', 'Education', 'Healthcare'],
      datasets: [{
        label: 'Resolution Days',
        data: [7.2, 2.5, 4.8, 1.8, 12.0, 9.4],
        backgroundColor: 'rgba(14, 165, 233, 0.85)',
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridCol }, ticks: { color: textCol, font: { size: 9 } } },
        y: { grid: { display: false }, ticks: { color: textCol, font: { size: 9 } } }
      }
    }
  });
}

function updateAnalyticsCharts() {
  if (!categoryChart) initCharts();

  const categories = ['Roads', 'Water Supply', 'Sanitation & Drainage', 'Street Lighting', 'Education Infrastructure', 'Healthcare Infrastructure'];
  const counts = [0, 0, 0, 0, 0, 0];

  state.issues.forEach(i => {
    if (i.status !== 'Resolved') {
      const idx = categories.indexOf(i.category);
      if (idx !== -1) counts[idx]++;
    }
  });

  categoryChart.data.datasets[0].data = counts;
  categoryChart.update();

  trendChart.data.datasets[0].data = [25, 42, 38, 55, 68, 68 + state.simulatedCount * 2];
  trendChart.update();
}

function updateChartsTheme() {
  const isLight = state.theme === 'light';
  const textCol = isLight ? '#4b5563' : '#9ca3af';
  const gridCol = isLight ? '#e5e7eb' : '#212c49';

  [categoryChart, trendChart, resolutionChart].forEach(chart => {
    if (!chart) return;
    if (chart.options.plugins && chart.options.plugins.legend && chart.options.plugins.legend.labels) {
      chart.options.plugins.legend.labels.color = textCol;
    }
    if (chart.options.scales) {
      if (chart.options.scales.x) {
        chart.options.scales.x.grid.color = gridCol;
        chart.options.scales.x.ticks.color = textCol;
      }
      if (chart.options.scales.y) {
        chart.options.scales.y.grid.color = gridCol;
        chart.options.scales.y.ticks.color = textCol;
      }
    }
    chart.update();
  });
}


// --- CITIZEN COMPLAINT FORM SUBMIT ---
function setupCitizenForm() {
  const form = document.getElementById("citizen-complaint-form");
  const uploadBtn = document.getElementById("image-upload-btn");
  const uploadInput = document.getElementById("comp-image-file");
  const removePreviewBtn = document.getElementById("remove-image-btn");
  const previewContainer = document.getElementById("image-preview-container");
  const previewImg = document.getElementById("image-preview");

  uploadBtn.addEventListener("click", () => uploadInput.click());
  uploadInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        previewImg.src = event.target.result;
        previewContainer.classList.remove("hidden");
        uploadBtn.classList.add("hidden");
        document.querySelectorAll(".mock-thumb").forEach(t => t.classList.remove("selected"));
      };
      reader.readAsDataURL(file);
    }
  });

  removePreviewBtn.addEventListener("click", () => {
    uploadInput.value = "";
    previewImg.src = "";
    previewContainer.classList.add("hidden");
    uploadBtn.classList.remove("hidden");
  });

  const thumbs = document.querySelectorAll(".mock-thumb");
  thumbs.forEach(thumb => {
    thumb.addEventListener("click", () => {
      thumbs.forEach(t => t.classList.remove("selected"));
      thumb.classList.add("selected");
      
      previewImg.src = thumb.src;
      previewContainer.classList.remove("hidden");
      uploadBtn.classList.add("hidden");
      uploadInput.value = "";
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("citizen-name").value || "Anonymous Citizen";
    const phone = document.getElementById("citizen-phone").value || "9999999999";
    const category = document.getElementById("comp-category").value;
    const title = document.getElementById("comp-title").value;
    const desc = document.getElementById("comp-desc").value;
    const lat = parseFloat(document.getElementById("selected-lat").textContent);
    const lng = parseFloat(document.getElementById("selected-lng").textContent);
    const photo = previewImg.src || "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80";
    const anonymous = document.getElementById("comp-anonymous").checked;

    const report = {
      sender: anonymous ? "Anonymous Citizen" : name,
      phone: phone,
      category: category,
      title: title,
      text: desc,
      coordinates: [lat, lng],
      photo: photo,
      date: "Just now"
    };

    form.reset();
    removePreviewBtn.click();
    setCitizenCoordinates(16.6854, 81.1895);

    runAIPipeline(report);
  });
}

// --- SECURE OFFICER COMPLAINT FORM SUBMIT & GEOLOCATION ---
function setupOfficerForm() {
  const form = document.getElementById("officer-register-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("off-citizen-name").value || "Walk-in Citizen";
    const phone = document.getElementById("off-citizen-phone").value || "9999999999";
    const aadhaar = document.getElementById("off-citizen-aadhaar").value || "N/A";
    const category = document.getElementById("off-comp-category").value;
    const title = document.getElementById("off-comp-title").value;
    const desc = document.getElementById("off-comp-desc").value;
    const lat = parseFloat(document.getElementById("off-selected-lat").textContent);
    const lng = parseFloat(document.getElementById("off-selected-lng").textContent);
    const fieldNotes = document.getElementById("off-field-notes").value;
    const preVerified = document.getElementById("off-pre-verify").checked;

    const report = {
      sender: name,
      phone: phone,
      aadhaar: aadhaar,
      category: category,
      title: title,
      text: `${desc} ${fieldNotes ? `\n[Officer Field Notes: ${fieldNotes}]` : ''}`,
      coordinates: [lat, lng],
      photo: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80",
      date: "Just now",
      isOfficerRegister: true,
      preVerified: preVerified
    };

    form.reset();
    setOfficerCoordinates(16.6854, 81.1895);
    runAIPipeline(report);
  });
}

function initOfficerRegisterMap() {
  officerRegisterMap = L.map('officer-register-map', {
    center: [16.6854, 81.1895],
    zoom: 15,
    zoomControl: false
  });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
    attribution: '&copy; OpenStreetMap &copy; CartoDB'
  }).addTo(officerRegisterMap);

  officerRegisterMap.on('click', (e) => {
    const { lat, lng } = e.latlng;
    setOfficerCoordinates(lat, lng);
  });

  officerRegisterMarker = L.marker([16.6854, 81.1895], { draggable: true }).addTo(officerRegisterMap);
  officerRegisterMarker.on('dragend', () => {
    const pos = officerRegisterMarker.getLatLng();
    setOfficerCoordinates(pos.lat, pos.lng);
  });

  const detectBtn = document.getElementById("btn-off-detect-gps");
  if (detectBtn) {
    detectBtn.addEventListener("click", detectOfficerLocation);
  }

  detectOfficerLocation();
}

function setOfficerCoordinates(lat, lng) {
  const latEl = document.getElementById("off-selected-lat");
  const lngEl = document.getElementById("off-selected-lng");
  if (latEl) latEl.textContent = lat.toFixed(5);
  if (lngEl) lngEl.textContent = lng.toFixed(5);
  if (officerRegisterMarker) {
    officerRegisterMarker.setLatLng([lat, lng]);
  }
  addLog(`Officer map coordinate selection updated: [${lat.toFixed(5)}, ${lng.toFixed(5)}]`, "info");
}

function detectOfficerLocation() {
  const detectBtn = document.getElementById("btn-off-detect-gps");
  if (detectBtn) {
    detectBtn.disabled = true;
    detectBtn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin text-blue"></i> Detecting...';
  }

  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        if (officerRegisterMap) {
          officerRegisterMap.setView([lat, lng], 16);
          setOfficerCoordinates(lat, lng);
          addLog(`GPS location detected for officer: [${lat.toFixed(5)}, ${lng.toFixed(5)}]`, "success");
          showNotificationToast("Location Detected", "Officer geotagged coordinates updated.", "success");
        }
        
        if (detectBtn) {
          detectBtn.disabled = false;
          detectBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs text-blue"></i> Detect Location';
        }
      },
      (error) => {
        addLog(`Officer location detection failed: ${error.message}. Defaulting to Pedapadu Secretariat.`, "warning");
        showNotificationToast("Location Failed", "Could not retrieve GPS. Defaulted to Eluru region.", "warning");
        
        if (detectBtn) {
          detectBtn.disabled = false;
          detectBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs text-blue"></i> Detect Location';
        }
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  } else {
    addLog("Geolocation is unsupported in this browser.", "warning");
    showNotificationToast("GPS Unsupported", "Geolocation is unsupported.", "warning");
    if (detectBtn) {
      detectBtn.disabled = false;
      detectBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs text-blue"></i> Detect Location';
    }
  }
}

// 9-STAGE INGESTION SIMULATION
function runAIPipeline(report) {
  const prefix = report.isOfficerRegister ? 'off-' : '';
  const idle = document.getElementById(`${prefix}pipeline-idle`);
  const activeBox = document.getElementById(`${prefix}pipeline-active-container`);
  const progress = document.getElementById(`${prefix}pipeline-progress`);
  const stagesList = document.getElementById(`${prefix}pipeline-stages-list`);
  const resultBox = document.getElementById(`${prefix}pipeline-result-box`);

  idle.classList.add("hidden");
  activeBox.classList.remove("hidden");
  resultBox.classList.add("hidden");
  progress.style.width = "0%";

  addLog(`Incoming complaint queue: [${report.category}] - Ingestion processing started.`, "info");

  const stages = [
    { num: 1, name: "Complaint Ingestion", status: "Ingesting raw packet...", log: `e-Sachivalayam: Packet ingested successfully. ID scheduled.` },
    { num: 2, name: "AI Image Analysis (YOLOv8)", status: "Evaluating photo evidence...", log: `YOLOv8: Classified infrastructure damage. Severity: High.` },
    { num: 3, name: "AI Text Analysis (NLP Engine)", status: "Parsing syntax...", log: `Sentence-BERT vector parsed. Language: English. Category: ${report.category}.` },
    { num: 4, name: "Location & Spatial Geotagging", status: "Resolving GPS nodes...", log: `Geotag check: Matches Pedapadu GP sector boundaries.` },
    { num: 5, name: "Duplicate Detection (Cosine Similarity)", status: "Comparing vector space...", log: "Checking DB vector overlaps..." },
    { num: 6, name: "Secretariat Problem Grouping", status: "Clustering...", log: "Integrating text nodes and photo maps..." },
    { num: 7, name: "AI Summary Generation (Mistral-7B)", status: "Synthesizing brief...", log: "Summary generated. Word count: 50." },
    { num: 8, name: "Weighted Priority Scoring", status: "Calibrating priority score...", log: "Calculating factors..." },
    { num: 9, name: "Dashboard Re-Ranking", status: "Sorting list and updating UI...", log: "UI and db sync finalized." }
  ];

  stagesList.innerHTML = "";
  stages.forEach(s => {
    stagesList.innerHTML += `
      <div class="pipeline-stage-item" id="${prefix}stage-item-${s.num}">
        <div class="stage-left">
          <div class="stage-num">${s.num}</div>
          <span class="stage-name">${s.name}</span>
        </div>
        <span class="stage-status" id="${prefix}stage-status-${s.num}">Awaiting...</span>
      </div>
    `;
  });

  let currentStageIdx = 0;

  function processNextStage() {
    if (currentStageIdx >= stages.length) {
      finalizeAIPipeline(report);
      return;
    }

    const s = stages[currentStageIdx];
    const item = document.getElementById(`${prefix}stage-item-${s.num}`);
    const status = document.getElementById(`${prefix}stage-status-${s.num}`);

    item.classList.add("active");
    status.textContent = s.status;

    if (s.num === 5) {
      const duplicateIssue = state.issues.find(issue => {
        if (issue.category !== report.category) return false;
        
        const dist = Math.sqrt(
          Math.pow(issue.coordinates[0] - report.coordinates[0], 2) +
          Math.pow(issue.coordinates[1] - report.coordinates[1], 2)
        );
        return dist < 0.0013; // Within ~150 meters
      });

      if (duplicateIssue) {
        s.log = `DUPLICATE FOUND! Cosine Similarity: 0.92 against Issue #${duplicateIssue.id} ("${duplicateIssue.title}"). Proximity: 82m.`;
        report.mergedIntoId = duplicateIssue.id;
      } else {
        s.log = `NO DUPLICATE FOUND. Proximity checks cleared. Creating new Master Issue.`;
      }
    } else if (s.num === 8) {
      if (report.mergedIntoId) {
        const dup = state.issues.find(i => i.id === report.mergedIntoId);
        const newScore = calculatePriorityScore({ ...dup, count: dup.count + 1 });
        s.log = `Recalculated priority. Reports: ${dup.count} -> ${dup.count + 1}. Score adjustment: ${dup.priority} -> ${newScore}.`;
      } else {
        s.log = `Score calibrated. Priority: 76/100 (Severity: 8, Safety: 7).`;
      }
    }

    addLog(`AI Ingest Phase ${s.num}: ${s.log}`, s.num === 5 && report.mergedIntoId ? "warning" : "info");
    progress.style.width = `${((s.num) / stages.length) * 100}%`;

    setTimeout(() => {
      item.classList.remove("active");
      item.classList.add("completed");
      status.textContent = "Complete";
      
      currentStageIdx++;
      processNextStage();
    }, 450);
  }

  processNextStage();
}

function finalizeAIPipeline(report) {
  const prefix = report.isOfficerRegister ? 'off-' : '';
  const resultBox = document.getElementById(`${prefix}pipeline-result-box`);
  resultBox.classList.remove("hidden");
  state.simulatedCount++;

  if (report.mergedIntoId) {
    const issue = state.issues.find(i => i.id === report.mergedIntoId);
    issue.count += 1;
    issue.reports.unshift({
      sender: report.sender,
      phone: report.phone,
      text: report.text,
      date: "Just now"
    });
    if (report.photo && !issue.photos.includes(report.photo)) {
      issue.photos.push(report.photo);
    }
    if (report.preVerified) {
      issue.verified = true;
      if (issue.status === 'Pending') {
        issue.status = 'Verified';
      }
    }
    
    const oldScore = issue.priority;
    issue.priority = calculatePriorityScore(issue);
    sortIssues();

    resultBox.className = `pipeline-summary-card ${report.isOfficerRegister ? 'success' : 'warning'}`;
    resultBox.innerHTML = `
      <h4><i class="fa-solid fa-copy"></i> Duplicate Merged!</h4>
      <p>The AI Engine identified this complaint as a duplicate of <strong>Issue #${issue.id}: "${issue.title}"</strong>.</p>
      <p style="margin-top: 4px;">Redundant ticket prevented. Master issue reports count is now <strong>${issue.count}</strong>. Priority Score recalculated from <strong>${oldScore}</strong> to <strong>${issue.priority}</strong>.</p>
    `;

    addLog(`Pipeline merged complaint from ${report.sender} into Master Issue #${issue.id}. Total reports: ${issue.count}.`, "warning");
    showNotificationToast("Complaint Grouped", `Merged into Master Issue #${issue.id}.`, "warning");
    state.selectedIssueId = issue.id;

  } else {
    const newId = state.issues.length > 0 ? Math.max(...state.issues.map(i => i.id)) + 1 : 1;
    const newIssue = {
      id: newId,
      title: report.title,
      category: report.category,
      count: 1,
      status: report.preVerified ? "Verified" : "Pending",
      severity: report.severity || 7,
      safety: report.safety || 7,
      age: 1,
      popImpact: 6,
      assetImportance: 6,
      verified: report.preVerified || false,
      coordinates: report.coordinates,
      aiSummary: report.isOfficerRegister 
        ? `Officer walk-in registration: "${report.text}". AI classified category as ${report.category}. Ground verification confirmed.`
        : `New citizen report filed: "${report.text}". AI classified category as ${report.category}. Proximity check registers no geographical conflicts. Field review requested.`,
      reports: [{ sender: report.sender, phone: report.phone, text: report.text, date: "Just now" }],
      photos: [report.photo]
    };

    newIssue.priority = calculatePriorityScore(newIssue);
    state.issues.push(newIssue);
    sortIssues();

    resultBox.className = "pipeline-summary-card success";
    resultBox.innerHTML = `
      <h4><i class="fa-solid fa-square-plus"></i> New Master Issue Created!</h4>
      <p>No similar problems found in geographic proximity. Created **Master Issue #${newId}: "${newIssue.title}"**.</p>
      <p style="margin-top: 4px;">Assigned to priority rank list with score of <strong>${newIssue.priority}/100</strong>.</p>
    `;

    addLog(`Pipeline established NEW Master Issue #${newId} with priority ${newIssue.priority}.`, "success");
    showNotificationToast("New Issue Created", `Master Issue #${newId} added to list.`, "success");
    state.selectedIssueId = newId;
  }

  updateDashboardViews();
}


// --- EVENT SIMULATORS ---
function simulateIncomingComplaint(type) {
  const isOfficer = state.activePortal === 'officer';
  if (isOfficer) {
    document.querySelector('#officer-portal .nav-item[data-target="officer-register"]').click();
  } else {
    if (state.activePortal !== 'citizen') {
      state.activePortal = 'citizen';
      document.getElementById("welcome-view").classList.add("hidden");
      document.getElementById("citizen-portal").classList.remove("hidden");
    }
    document.querySelector('#citizen-portal .nav-item[data-target="citizen-submit"]').click();
    setTimeout(() => {
      if (!citizenMap) initCitizenMap();
      else citizenMap.invalidateSize();
    }, 100);
  }

  let report = {};
  if (type === 'single') {
    report = {
      sender: "Subba Rao",
      phone: "9123456789",
      category: "Water Supply",
      title: "Drinking water pipe leak in Ward 5 Lane",
      text: "Major water leak from underground connection pipe near the Panchayat water valve box. Water is pooling on side alley since morning.",
      coordinates: [16.6920, 81.1820],
      photo: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=400&q=80",
      date: "Just now"
    };
  } else if (type === 'duplicate') {
    report = {
      sender: "Ch. Venkat",
      phone: "7095123456",
      category: "Roads",
      title: "Big potholes at temple crossing",
      text: "Extreme potholes on temple junction road. My scooter wheel got damaged. Kids are falling while walking. Please patch it.",
      coordinates: [16.6828, 81.1893],
      photo: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?w=400&q=80",
      date: "Just now"
    };
  } else if (type === 'critical') {
    addLog("CRITICAL TRANSMISSION: SMS Emergency Gateway Triggered.", "critical");
    report = {
      sender: "HM. Sridevi (ZPHS School)",
      phone: "9988112233",
      category: "Education Infrastructure",
      title: "ZPHS Classroom Roof Structural Failure",
      text: "Secretariat Urgent! Concrete block collapsed from classroom ceiling. Thankfully during break so no children hurt. Rest of roof shows massive seepage and cracking. Class closed.",
      coordinates: [16.6872, 81.1945],
      photo: "https://images.unsplash.com/photo-1516216628859-9bccecab13ca?w=400&q=80",
      date: "Just now"
    };
  }

  if (isOfficer) {
    report.isOfficerRegister = true;
    report.preVerified = true;
  }

  setTimeout(() => {
    if (type === 'critical') {
      const prefix = isOfficer ? 'off-' : '';
      const idle = document.getElementById(`${prefix}pipeline-idle`);
      const activeBox = document.getElementById(`${prefix}pipeline-active-container`);
      const progress = document.getElementById(`${prefix}pipeline-progress`);
      const resultBox = document.getElementById(`${prefix}pipeline-result-box`);

      idle.classList.add("hidden");
      activeBox.classList.remove("hidden");
      resultBox.classList.add("hidden");
      progress.style.width = "0%";

      progress.style.width = "100%";
      addLog("AI Pipeline analyzing emergency structure...", "critical");

      setTimeout(() => {
        const newId = state.issues.length > 0 ? Math.max(...state.issues.map(i => i.id)) + 1 : 1;
        const newIssue = {
          id: newId,
          title: report.title,
          category: report.category,
          count: 12,
          status: "Pending",
          severity: 10,
          safety: 10,
          age: 1,
          popImpact: 8,
          assetImportance: 10,
          verified: true,
          coordinates: report.coordinates,
          aiSummary: "CLASSROOM CEILING COLLAPSE AT ZPHS SCHOOL. Roof structural failure reported. Waiting room isolated. High risk of secondary concrete peeling. Emergency reconstruction required immediately.",
          reports: [
            { sender: report.sender, phone: report.phone, text: report.text, date: "Just now" },
            { sender: "P. Raghava", phone: "8122334455", text: "School roof ceiling concrete fell inside classroom. Safe escape.", date: "10 mins ago" }
          ],
          photos: [report.photo]
        };

        newIssue.priority = calculatePriorityScore(newIssue);
        state.issues.push(newIssue);
        sortIssues();

        state.selectedIssueId = newId;
        updateDashboardViews();

        activeBox.classList.add("hidden");
        resultBox.classList.remove("hidden");
        resultBox.className = "pipeline-summary-card danger";
        resultBox.innerHTML = `
          <h4><i class="fa-solid fa-triangle-exclamation text-rose"></i> EMERGENCY PRIORITY RANK #1 DETECTED</h4>
          <p>Created **Master Issue #${newId}: "${newIssue.title}"**.</p>
          <p style="margin-top: 4px;">Severity and safety hazard threshold exceeded. Assigned Priority score: <strong>${newIssue.priority}/100</strong>. Dispatched alert to MDO.</p>
        `;

        addLog(`Emergency pipeline established Master Issue #${newId}. Priority score: 100/100. Pushed to Rank 1.`, "critical");
        showNotificationToast("EMERGENCY LEVEL 10", "Pushed to Rank 1 on Officer Dashboard.", "danger");
      }, 1000);
    } else {
      runAIPipeline(report);
    }
  }, 150);
}


// --- AREA Rankings PAGE ---
function renderLeaderboard() {
  const tbody = document.getElementById("district-leaderboard-body");
  if (!tbody) return;

  tbody.innerHTML = "";
  const sorted = [...state.villages].sort((a, b) => b.health - a.health);

  sorted.forEach((v, index) => {
    let statusClass = 'text-green';
    let statusBadge = 'badge-emerald';
    if (v.health < 35) { statusClass = 'text-rose'; statusBadge = 'badge-status escalated'; }
    else if (v.health < 56) { statusClass = 'text-rose'; statusBadge = 'badge-status escalated'; }
    else if (v.health < 82) { statusClass = 'text-amber'; statusBadge = 'badge-status pending'; }

    const isCurrent = v.name.includes("Pedapadu");
    const row = document.createElement("tr");
    row.style.cursor = 'pointer';
    if (isCurrent) {
      row.style.backgroundColor = 'var(--primary-glow)';
      row.style.borderLeft = '3px solid var(--primary)';
    }

    row.innerHTML = `
      <td style="font-weight: 700; font-family: 'Outfit';">#${index + 1}</td>
      <td style="font-weight: 600;">${v.name}</td>
      <td style="font-weight: 600; color: var(--rose);">${v.activeCount}</td>
      <td>${v.resolvedCount}</td>
      <td style="color: var(--text-muted); font-size:12px;">${v.primaryIssue}</td>
      <td style="font-weight: 700; font-size: 15px;" class="${statusClass}">${v.health}/100</td>
      <td><span class="badge-status ${statusBadge}">${v.status}</span></td>
    `;
    
    row.addEventListener("click", () => {
      openAreaDetailsModal(v.name);
    });

    tbody.appendChild(row);
  });

  const sum = state.villages.reduce((acc, v) => acc + v.health, 0);
  const avg = (sum / state.villages.length).toFixed(1);
  document.getElementById("mandal-avg-health").textContent = avg;
}

// --- AREA DETAILS MODAL CONTROL ---
function setupAreaModal() {
  const closeBtn = document.getElementById("btn-close-area-modal");
  if (closeBtn) {
    closeBtn.addEventListener("click", closeAreaDetailsModal);
  }

  const modal = document.getElementById("area-details-modal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        closeAreaDetailsModal();
      }
    });
  }
}

function openAreaDetailsModal(villageName) {
  const modal = document.getElementById("area-details-modal");
  if (!modal) return;

  const cleanName = villageName.replace(" (Current)", "");

  // Find village in state
  const village = state.villages.find(v => v.name === villageName || v.name.replace(" (Current)", "") === cleanName);
  if (!village) return;

  // Set GP Name and info
  document.getElementById("modal-gp-name").textContent = `${cleanName} Gram Panchayat`;
  document.getElementById("modal-gp-health").textContent = `${village.health}/100`;
  
  // Set health text color dynamically
  const healthEl = document.getElementById("modal-gp-health");
  healthEl.className = ""; // Reset
  if (village.health >= 82) healthEl.className = "text-emerald";
  else if (village.health >= 56) healthEl.className = "text-amber";
  else healthEl.className = "text-rose";

  document.getElementById("modal-gp-active").textContent = village.activeCount;
  document.getElementById("modal-gp-resolved").textContent = village.resolvedCount;
  
  const statusEl = document.getElementById("modal-gp-status");
  statusEl.textContent = village.status;
  statusEl.className = "badge-status"; // Reset
  if (village.status === 'Good') statusEl.classList.add("resolved");
  else if (village.status === 'Needs Attention') statusEl.classList.add("pending");
  else statusEl.classList.add("escalated");

  // Load problems for that GP
  const problemsContainer = document.getElementById("modal-gp-problems-container");
  problemsContainer.innerHTML = "";

  // If it's the current village (Pedapadu), load real data from state.issues!
  if (cleanName === 'Pedapadu') {
    const activeIssues = state.issues.filter(i => i.status !== 'Resolved');
    if (activeIssues.length === 0) {
      problemsContainer.innerHTML = `
        <div style="padding: 20px; text-align: center; color: var(--text-muted);">
          <i class="fa-solid fa-check-double text-emerald" style="font-size: 24px; margin-bottom: 6px;"></i>
          <p>No active unresolved problems in Pedapadu GP!</p>
        </div>
      `;
    } else {
      activeIssues.forEach(issue => {
        const scoreClass = getScoreClass(issue.priority);
        const card = document.createElement("div");
        card.className = `modal-problem-card ${scoreClass}`;
        card.innerHTML = `
          <div class="modal-problem-card-header">
            <h5>${issue.title}</h5>
            <span class="score text-${scoreClass === 'critical' ? 'rose' : scoreClass === 'high' ? 'amber' : scoreClass === 'medium' ? 'blue' : 'emerald'}">${issue.priority}/100</span>
          </div>
          <p>${issue.aiSummary}</p>
          <div class="modal-problem-meta">
            <span><i class="fa-solid fa-people-line"></i> ${issue.count} Reports</span>
            <span><i class="fa-solid fa-hourglass-half"></i> ${issue.age} Days Active</span>
            <span><i class="fa-solid fa-tag"></i> ${issue.category}</span>
          </div>
        `;
        problemsContainer.appendChild(card);
      });
    }
  } else {
    // Mock the specific village's primary issues
    const mockProblems = getMockProblemsForVillage(cleanName, village.primaryIssue);
    mockProblems.forEach(issue => {
      const card = document.createElement("div");
      card.className = `modal-problem-card ${issue.severity}`;
      card.innerHTML = `
        <div class="modal-problem-card-header">
          <h5>${issue.title}</h5>
          <span class="score text-${issue.severity === 'critical' ? 'rose' : issue.severity === 'high' ? 'amber' : issue.severity === 'medium' ? 'blue' : 'emerald'}">${issue.score}/100</span>
        </div>
        <p>${issue.desc}</p>
        <div class="modal-problem-meta">
          <span><i class="fa-solid fa-people-line"></i> ${issue.reports} Reports</span>
          <span><i class="fa-solid fa-hourglass-half"></i> ${issue.age} Days Active</span>
          <span><i class="fa-solid fa-tag"></i> ${issue.category}</span>
        </div>
      `;
      problemsContainer.appendChild(card);
    });
  }

  // Show Modal
  modal.classList.remove("hidden");
}

function closeAreaDetailsModal() {
  const modal = document.getElementById("area-details-modal");
  if (modal) modal.classList.add("hidden");
}

// Generate the thematic mock problems
function getMockProblemsForVillage(name, primaryIssue) {
  if (name === 'Pedavegi') {
    return [
      {
        title: "Potholes along Pedavegi Main Road",
        category: "Roads",
        score: 48,
        severity: "low",
        reports: 8,
        age: 15,
        desc: "Minor pits and asphalt weathering along the main connector road. No immediate structural danger, but creates vehicle drag."
      },
      {
        title: "Slight shoulder erosion near canal crossing",
        category: "Roads",
        score: 35,
        severity: "low",
        reports: 3,
        age: 8,
        desc: "Soil erosion on the side shoulder. Requires sand bagging before the next heavy monsoon stream to avoid side slippage."
      }
    ];
  } else if (name === 'Koppaka') {
    return [
      {
        title: "Contiguous streetlamp failure in Ward 2",
        category: "Street Lighting",
        score: 68,
        severity: "medium",
        reports: 24,
        age: 12,
        desc: "A chain of 6 non-functional sodium lamps creating a dark zone along the residential lane. Residents request LED replacement."
      },
      {
        title: "Flickering high-mast light at transit junction",
        category: "Street Lighting",
        score: 52,
        severity: "medium",
        reports: 11,
        age: 5,
        desc: "Intermittent power supply to the primary junction light. Suspected ballast wear. Needs electrician review."
      }
    ];
  } else if (name === 'Denduluru') {
    return [
      {
        title: "High Turbidity in Ward 1 drinking water line",
        category: "Water Supply",
        score: 84,
        severity: "high",
        reports: 45,
        age: 7,
        desc: "Muddy and foul smelling drinking water supply reported. Vector-borne sickness hazard detected in 4 families. Clogging check running."
      },
      {
        title: "Overhead Tank Valve Leakage",
        category: "Water Supply",
        score: 62,
        severity: "medium",
        reports: 18,
        age: 14,
        desc: "Water pressure loss due to mechanical valve corrosion on the primary reservoir. Waste overflow occurring during pump run."
      }
    ];
  } else if (name === 'Challapalli') {
    return [
      {
        title: "Panchayat School Classroom Ceiling Crack",
        category: "Education Infrastructure",
        score: 95,
        severity: "critical",
        reports: 38,
        age: 2,
        desc: "Severe structural peeling and concrete fragment drop in active school building. Classroom evacuated. Emergency repair required."
      },
      {
        title: "Clogged drainage channel behind clinic",
        category: "Sanitation & Drainage",
        score: 78,
        severity: "high",
        reports: 51,
        age: 10,
        desc: "Primary canal blocked with plastic and silt, causing back-flow into the clinic courtyard. Vector breeding hazard."
      }
    ];
  }
  return [];
}


