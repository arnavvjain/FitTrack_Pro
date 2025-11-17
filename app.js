// Static demo data for the dashboard
const wellnessData = {
  date: "Today",
  steps: {
    current: 8423,
    goal: 10000,
  },
  calories: {
    current: 532,
    goal: 700,
  },
  water: {
    currentLiters: 1.9,
    goalLiters: 2.5,
  },
  challenge: {
    stepsTarget: 9000,
    distanceKmTarget: 5,
    speedKmhTarget: 9.5,
    pointsPerCompletion: 50,
  },
};

const activityData = [
  {
    id: "a1",
    name: "Morning Run",
    duration: 35,
    calories: 280,
    timeOfDay: "morning",
    timeLabel: "06:45",
  },
  {
    id: "a2",
    name: "Cycling Commute",
    duration: 20,
    calories: 140,
    timeOfDay: "morning",
    timeLabel: "08:30",
  },
  {
    id: "a3",
    name: "Desk Stretching",
    duration: 10,
    calories: 40,
    timeOfDay: "afternoon",
    timeLabel: "14:10",
  },
  {
    id: "a4",
    name: "Evening Yoga",
    duration: 25,
    calories: 110,
    timeOfDay: "evening",
    timeLabel: "19:30",
  },
];

const mealData = {
  breakfast: [
    { id: "b1", label: "Greek Yogurt & Berries", calories: 220 },
    { id: "b2", label: "Oatmeal with Almonds", calories: 190 },
  ],
  lunch: [
    { id: "l1", label: "Grilled Chicken Bowl", calories: 430 },
    { id: "l2", label: "Sparkling Water", calories: 0 },
  ],
  dinner: [
    { id: "d1", label: "Salmon & Veggies", calories: 410 },
    { id: "d2", label: "Side Salad", calories: 120 },
  ],
};

const weeklyInsights = {
  activities: [
    { day: "Mon", sessions: 3 },
    { day: "Tue", sessions: 2 },
    { day: "Wed", sessions: 4 },
    { day: "Thu", sessions: 3 },
    { day: "Fri", sessions: 2 },
    { day: "Sat", sessions: 5 },
    { day: "Sun", sessions: 3 },
  ],
  calories: [
    { day: "Mon", calories: 1850 },
    { day: "Tue", calories: 1720 },
    { day: "Wed", calories: 1940 },
    { day: "Thu", calories: 1810 },
    { day: "Fri", calories: 2100 },
    { day: "Sat", calories: 2230 },
    { day: "Sun", calories: 1950 },
  ],
};

// Storage keys
const STORAGE_KEYS = {
  ACTIVITIES: "fittrack_activities",
  MEALS: "fittrack_meals",
  CHALLENGE: "fittrack_challenge",
};

// Utility helpers
const select = (selector, parent = document) => parent.querySelector(selector);
const selectAll = (selector, parent = document) =>
  Array.from(parent.querySelectorAll(selector));

function formatNumber(num) {
  return num.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

function formatLiters(value) {
  return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
}

function loadFromStorage(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage failures can be ignored for this demo
  }
}

// Navigation and live clock
function initNavigation() {
  const navItems = selectAll(".nav-item");
  const pages = selectAll(".page");

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      navItems.forEach((b) => b.classList.toggle("active", b === btn));
      pages.forEach((section) =>
        section.classList.toggle("page-active", section.id === target)
      );
    });
  });
}

function initClock() {
  const clockEl = select("#liveClock");
  const dateEl = select("#overviewDate");

  function updateClock() {
    const now = new Date();
    clockEl.textContent = now.toLocaleTimeString(undefined, {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    dateEl.textContent = now.toLocaleDateString(undefined, {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  updateClock();
  setInterval(updateClock, 1000);
}

// Overview page
function initOverview() {
  const stepsValue = select("#stepsValue");
  const stepsLabel = select("#stepsLabel");
  const caloriesValue = select("#caloriesValue");
  const caloriesLabel = select("#caloriesLabel");
  const waterValue = select("#waterValue");
  const waterGoal = select("#waterGoal");
  const waterPercent = select("#waterPercent");
  const waterBar = select("#waterBar");

   const challengeStatusLabel = select("#challengeStatusLabel");
   const challengeStepsTarget = select("#challengeStepsTarget");
   const challengeDistanceTarget = select("#challengeDistanceTarget");
   const challengeSpeedTarget = select("#challengeSpeedTarget");
   const challengePointsBadge = select("#challengePointsBadge");
   const awardStatusText = select("#awardStatusText");
   const completeBtn = select("#challengeCompleteBtn");
   const shareBtn = select("#shareStatusBtn");

  const stepsCircle = select('.circle-progress[data-type="steps"] .progress');
  const caloriesCircle = select(
    '.circle-progress[data-type="calories"] .progress'
  );

  const stepsPct = Math.min(
    100,
    (wellnessData.steps.current / wellnessData.steps.goal) * 100
  );
  const caloriesPct = Math.min(
    100,
    (wellnessData.calories.current / wellnessData.calories.goal) * 100
  );
  const waterPct = Math.min(
    100,
    (wellnessData.water.currentLiters / wellnessData.water.goalLiters) * 100
  );

  stepsValue.textContent = formatNumber(wellnessData.steps.current);
  stepsLabel.textContent = `${formatNumber(
    wellnessData.steps.goal
  )} steps goal`;

  caloriesValue.textContent = formatNumber(wellnessData.calories.current);
  caloriesLabel.textContent = `${formatNumber(
    wellnessData.calories.goal
  )} kcal goal`;

  waterValue.textContent = formatLiters(wellnessData.water.currentLiters);
  waterGoal.textContent = formatLiters(wellnessData.water.goalLiters);
  waterPercent.textContent = `${waterPct.toFixed(0)}%`;

  const circ = 2 * Math.PI * 52;
  const stepsOffset = circ * (1 - stepsPct / 100);
  const caloriesOffset = circ * (1 - caloriesPct / 100);

  requestAnimationFrame(() => {
    stepsCircle.style.strokeDashoffset = stepsOffset.toString();
    caloriesCircle.style.strokeDashoffset = caloriesOffset.toString();
    waterBar.style.width = `${waterPct}%`;
  });

  // Daily challenge + awards
  const challengeState =
    loadFromStorage(STORAGE_KEYS.CHALLENGE, null) || {
      completed: false,
      points: 0,
    };

  const { stepsTarget, distanceKmTarget, speedKmhTarget, pointsPerCompletion } =
    wellnessData.challenge;

  challengeStepsTarget.textContent = formatNumber(stepsTarget);
  challengeDistanceTarget.textContent = `${distanceKmTarget} km`;
  challengeSpeedTarget.textContent = `${speedKmhTarget} km/h`;

  function refreshChallengeUI() {
    challengePointsBadge.textContent = `${challengeState.points} pts`;
    if (challengeState.completed) {
      challengeStatusLabel.textContent = "Completed";
      challengeStatusLabel.classList.remove("pill-warning");
      challengeStatusLabel.classList.add("pill-success");
      awardStatusText.textContent =
        "Nice work! You’ve completed today’s challenge and earned bonus points.";
      completeBtn.disabled = true;
      completeBtn.textContent = "Challenge Completed";
    } else {
      challengeStatusLabel.textContent = "In progress";
      challengeStatusLabel.classList.remove("pill-success");
      challengeStatusLabel.classList.add("pill-warning");
      awardStatusText.textContent =
        "Finish today’s challenge to unlock your daily reward points.";
      completeBtn.disabled = false;
      completeBtn.textContent = "Mark Challenge as Completed";
    }
  }

  refreshChallengeUI();

  completeBtn.addEventListener("click", () => {
    if (challengeState.completed) return;
    challengeState.completed = true;
    challengeState.points += pointsPerCompletion;
    saveToStorage(STORAGE_KEYS.CHALLENGE, challengeState);
    refreshChallengeUI();
    showModal(
      "Daily Challenge Complete",
      `You crushed your daily challenge and earned ${pointsPerCompletion} points.`
    );
  });

  shareBtn.addEventListener("click", async () => {
    const caption = `FitTrack Pro — Daily Run ✅
Steps: ${formatNumber(wellnessData.steps.current)} / ${formatNumber(
      wellnessData.steps.goal
    )}
Calories burned: ${formatNumber(
      wellnessData.calories.current
    )} kcal
Water: ${formatLiters(
      wellnessData.water.currentLiters
    )} L out of ${formatLiters(
      wellnessData.water.goalLiters
    )} L\n\nDaily challenge: ${
      challengeState.completed ? "COMPLETED 🎉" : "in progress"
    }\n\nShare this as your caption on Instagram or your favorite social app.`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "FitTrack Pro — Running Status",
          text: caption,
        });
        showToast("Sharing sheet opened (if supported by your device).");
        return;
      } catch {
        // fall through to copy flow
      }
    }

    // Fallback: copy to clipboard if possible, otherwise just show text in modal
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(caption);
        showToast("Running status copied. Paste into Instagram to share.");
        return;
      } catch {
        // ignore and fall through
      }
    }

    showModal(
      "Share Your Run",
      "Copy and paste your running status into Instagram:\n\n" + caption
    );
  });
}

// Activity log
function initActivityLog() {
  const stored = loadFromStorage(STORAGE_KEYS.ACTIVITIES, null);
  let activities = Array.isArray(stored) && stored.length > 0 ? stored : activityData.slice();

  const listEl = select("#activityList");
  const emptyEl = select("#activityEmpty");
  const countEl = select("#activityCount");
  const filterButtons = selectAll("#activityFilters .chip");

  let activeFilter = "all";

  function renderActivities() {
    listEl.innerHTML = "";
    const filtered =
      activeFilter === "all"
        ? activities
        : activities.filter((a) => a.timeOfDay === activeFilter);

    countEl.textContent = `${filtered.length} item${filtered.length !== 1 ? "s" : ""}`;
    emptyEl.style.display = filtered.length === 0 ? "block" : "none";

    filtered.forEach((activity) => {
      const li = document.createElement("li");
      li.className = "activity-item";
      li.innerHTML = `
        <div class="activity-item-title">${activity.name}</div>
        <div class="activity-item-time">${activity.timeLabel}</div>
        <div class="activity-item-duration">${activity.duration} min</div>
        <div class="activity-item-calories">${activity.calories} kcal</div>
      `;

      const tag = document.createElement("span");
      tag.className = "activity-item-tag";
      tag.textContent = activity.timeOfDay;
      li.appendChild(tag);

      listEl.appendChild(li);
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle("chip-active", b === btn));
      renderActivities();
    });
  });

  const form = select("#activityForm");
  const nameInput = select("#activityName");
  const durationInput = select("#activityDuration");
  const caloriesInput = select("#activityCalories");

  function setFieldError(input, message) {
    const wrapper = input.closest(".field");
    const errorEl = select(`.field-error[data-for="${input.id}"]`);
    if (!wrapper || !errorEl) return;
    if (message) {
      wrapper.classList.add("field-invalid");
      errorEl.textContent = message;
    } else {
      wrapper.classList.remove("field-invalid");
      errorEl.textContent = "";
    }
  }

  function inferTimeOfDay() {
    const now = new Date();
    const hour = now.getHours();
    if (hour < 12) return "morning";
    if (hour < 18) return "afternoon";
    return "evening";
  }

  function handleSubmit(e) {
    e.preventDefault();
    let isValid = true;

    const name = nameInput.value.trim();
    const duration = Number(durationInput.value);
    const calories = Number(caloriesInput.value);

    if (!name) {
      setFieldError(nameInput, "Please enter an activity name.");
      isValid = false;
    } else {
      setFieldError(nameInput, "");
    }

    if (!Number.isFinite(duration) || duration <= 0) {
      setFieldError(durationInput, "Enter duration in minutes (greater than 0).");
      isValid = false;
    } else {
      setFieldError(durationInput, "");
    }

    if (!Number.isFinite(calories) || calories <= 0) {
      setFieldError(caloriesInput, "Enter calories burned (greater than 0).");
      isValid = false;
    } else {
      setFieldError(caloriesInput, "");
    }

    if (!isValid) return;

    const now = new Date();
    const timeLabel = now.toLocaleTimeString(undefined, {
      hour12: false,
      hour: "2-digit",
      minute: "2-digit",
    });

    const newActivity = {
      id: `custom_${Date.now()}`,
      name,
      duration,
      calories,
      timeOfDay: inferTimeOfDay(),
      timeLabel,
    };

    activities = [newActivity, ...activities];
    saveToStorage(STORAGE_KEYS.ACTIVITIES, activities);
    renderActivities();
    form.reset();

    showModal("Activity Added", "Your activity was added successfully.");
  }

  form.addEventListener("submit", handleSubmit);

  renderActivities();
}

// Meal planner
function initMealPlanner() {
  const stored = loadFromStorage(STORAGE_KEYS.MEALS, null);
  let meals =
    stored && typeof stored === "object"
      ? stored
      : {
          breakfast: mealData.breakfast.slice(),
          lunch: mealData.lunch.slice(),
          dinner: mealData.dinner.slice(),
        };

  const mealTotals = {
    breakfast: select('[data-meal-total="breakfast"]'),
    lunch: select('[data-meal-total="lunch"]'),
    dinner: select('[data-meal-total="dinner"]'),
  };
  const dailyTotalEl = select("#mealTotalCalories");

  function calculateTotals() {
    const totals = {
      breakfast: meals.breakfast.reduce((sum, item) => sum + item.calories, 0),
      lunch: meals.lunch.reduce((sum, item) => sum + item.calories, 0),
      dinner: meals.dinner.reduce((sum, item) => sum + item.calories, 0),
    };
    const dailyTotal = totals.breakfast + totals.lunch + totals.dinner;

    mealTotals.breakfast.textContent = `${totals.breakfast} kcal`;
    mealTotals.lunch.textContent = `${totals.lunch} kcal`;
    mealTotals.dinner.textContent = `${totals.dinner} kcal`;
    dailyTotalEl.textContent = `${dailyTotal} kcal / day`;
  }

  function renderMealList(mealKey) {
    const list = select(`[data-meal-list="${mealKey}"]`);
    list.innerHTML = "";
    meals[mealKey].forEach((item) => {
      const li = document.createElement("li");
      li.className = "meal-item";
      li.dataset.id = item.id;
      li.innerHTML = `
        <div class="meal-item-main">
          <div class="meal-item-label">${item.label}</div>
          <div class="meal-item-calories">${item.calories} kcal</div>
        </div>
      `;
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "meal-item-remove";
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => {
        meals[mealKey] = meals[mealKey].filter((m) => m.id !== item.id);
        saveToStorage(STORAGE_KEYS.MEALS, meals);
        renderMealList(mealKey);
        calculateTotals();
      });

      li.appendChild(removeBtn);
      list.appendChild(li);
    });
  }

  function renderAllMeals() {
    renderMealList("breakfast");
    renderMealList("lunch");
    renderMealList("dinner");
    calculateTotals();
  }

  const mealForms = selectAll(".meal-form");
  mealForms.forEach((form) => {
    const mealKey = form.dataset.mealForm;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const labelInput = form.querySelector('input[name="label"]');
      const caloriesInput = form.querySelector('input[name="calories"]');

      const label = labelInput.value.trim();
      const calories = Number(caloriesInput.value);

      if (!label || !Number.isFinite(calories) || calories <= 0) {
        return;
      }

      const newItem = {
        id: `${mealKey}_${Date.now()}`,
        label,
        calories,
      };

      meals[mealKey].push(newItem);
      saveToStorage(STORAGE_KEYS.MEALS, meals);
      renderMealList(mealKey);
      calculateTotals();
      form.reset();
    });
  });

  renderAllMeals();
}

// Insights and summary
function initInsights() {
  const activitiesChart = select("#weeklyActivitiesChart");
  const caloriesChart = select("#weeklyCaloriesChart");
  const roughGraph = select("#roughGraphCanvas");

  function renderActivitiesChart() {
    activitiesChart.innerHTML = "";
    const maxSessions = Math.max(
      ...weeklyInsights.activities.map((d) => d.sessions)
    );
    weeklyInsights.activities.forEach((d) => {
      const bar = document.createElement("div");
      bar.className = "bar";
      const visual = document.createElement("div");
      visual.className = "bar-visual";
      const fill = document.createElement("div");
      fill.className = "bar-fill-vertical";
      const heightPct = (d.sessions / maxSessions) * 100;
      fill.style.height = "0%";
      requestAnimationFrame(() => {
        fill.style.height = `${heightPct}%`;
      });
      visual.appendChild(fill);

      const labelMain = document.createElement("div");
      labelMain.className = "bar-label-main";
      labelMain.textContent = d.day;

      const labelSub = document.createElement("div");
      labelSub.className = "bar-label-sub";
      labelSub.textContent = `${d.sessions} sessions`;

      bar.appendChild(visual);
      bar.appendChild(labelMain);
      bar.appendChild(labelSub);
      activitiesChart.appendChild(bar);
    });
  }

  function renderCaloriesChart() {
    caloriesChart.innerHTML = "";
    const maxCalories = Math.max(
      ...weeklyInsights.calories.map((d) => d.calories)
    );
    weeklyInsights.calories.forEach((d) => {
      const bar = document.createElement("div");
      bar.className = "bar";
      const visual = document.createElement("div");
      visual.className = "bar-visual";
      const fill = document.createElement("div");
      fill.className = "bar-fill-vertical";
      const heightPct = (d.calories / maxCalories) * 100;
      fill.style.height = "0%";
      requestAnimationFrame(() => {
        fill.style.height = `${heightPct}%`;
      });
      visual.appendChild(fill);

      const labelMain = document.createElement("div");
      labelMain.className = "bar-label-main";
      labelMain.textContent = d.day;

      const labelSub = document.createElement("div");
      labelSub.className = "bar-label-sub";
      labelSub.textContent = `${d.calories} kcal`;

      bar.appendChild(visual);
      bar.appendChild(labelMain);
      bar.appendChild(labelSub);
      caloriesChart.appendChild(bar);
    });
  }

  renderActivitiesChart();
  renderCaloriesChart();

  function renderRoughGraph() {
    if (!roughGraph) return;
    const rect = roughGraph.getBoundingClientRect();
    if (!rect.width || !rect.height) {
      requestAnimationFrame(renderRoughGraph);
      return;
    }

    roughGraph.innerHTML = "";
    const padding = 26;
    const usableWidth = Math.max(rect.width - padding * 2, 1);
    const usableHeight = Math.max(rect.height - padding * 2, 1);
    const caloriesData = weeklyInsights.calories;
    const maxCalories = Math.max(...caloriesData.map((d) => d.calories));
    const jitter = (idx) => {
      if (idx === 0 || idx === caloriesData.length - 1) return 0;
      return (idx % 2 === 0 ? 1 : -1) * 8;
    };

    const points = caloriesData.map((d, idx) => {
      const ratio = caloriesData.length > 1 ? idx / (caloriesData.length - 1) : 0;
      const x = padding + ratio * usableWidth + jitter(idx);
      const y =
        padding +
        usableHeight -
        (d.calories / maxCalories) * usableHeight +
        Math.sin(idx * 1.1) * 3;
      return { x, y, day: d.day, value: d.calories };
    });

    points.forEach((point, idx) => {
      if (idx === points.length - 1) return;
      const next = points[idx + 1];
      const dx = next.x - point.x;
      const dy = next.y - point.y;
      const length = Math.sqrt(dx * dx + dy * dy);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      const line = document.createElement("div");
      line.className = "rough-line";
      line.style.width = `${length}px`;
      line.style.left = `${point.x}px`;
      line.style.top = `${point.y}px`;
      line.style.transform = `translateY(-50%) rotate(${angle}deg)`;
      roughGraph.appendChild(line);
    });

    points.forEach((point, idx) => {
      const node = document.createElement("div");
      node.className = "rough-point";
      node.style.left = `${point.x}px`;
      node.style.top = `${point.y}px`;
      roughGraph.appendChild(node);

      const label = document.createElement("div");
      label.className = "rough-point-label";
      label.textContent = point.day;
      label.style.left = `${point.x}px`;
      label.style.top = `${point.y}px`;
      roughGraph.appendChild(label);

      const sub = document.createElement("div");
      sub.className = "rough-point-sub";
      sub.textContent = `${point.value} kcal`;
      sub.style.left = `${point.x}px`;
      sub.style.top = `${point.y}px`;
      roughGraph.appendChild(sub);
    });
  }

  renderRoughGraph();
  window.addEventListener("resize", renderRoughGraph);

  const downloadBtn = select("#downloadSummary");
  const resetBtn = select("#resetDashboard");

  downloadBtn.addEventListener("click", () => {
    showToast("Summary download simulated. (Static dashboard demo)");
  });

  resetBtn.addEventListener("click", () => {
    window.localStorage.removeItem(STORAGE_KEYS.ACTIVITIES);
    window.localStorage.removeItem(STORAGE_KEYS.MEALS);
    showToast("Dashboard reset. Reloading static values.");
    setTimeout(() => {
      window.location.reload();
    }, 600);
  });
}

// Modal + toast
function initModal() {
  const overlay = select("#modalOverlay");
  const closeBtn = select("#modalClose");

  function hide() {
    overlay.classList.remove("visible");
    overlay.setAttribute("aria-hidden", "true");
  }

  closeBtn.addEventListener("click", hide);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) hide();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") hide();
  });
}

function showModal(title, message) {
  const overlay = select("#modalOverlay");
  const titleEl = select("#modalTitle");
  const messageEl = select("#modalMessage");

  titleEl.textContent = title;
  messageEl.textContent = message;
  overlay.classList.add("visible");
  overlay.setAttribute("aria-hidden", "false");
}

function showToast(message) {
  const toast = select("#toast");
  const messageEl = select("#toastMessage");
  messageEl.textContent = message;
  toast.classList.add("visible");
  toast.setAttribute("aria-hidden", "false");
  setTimeout(() => {
    toast.classList.remove("visible");
    toast.setAttribute("aria-hidden", "true");
  }, 2200);
}

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initClock();
  initOverview();
  initActivityLog();
  initMealPlanner();
  initInsights();
  initModal();
});


