/**
 * Baseline Survey Automator - Interactive Motion, Gentle Ambient Snow & Cosmic Particle Engine + Workflow Controller
 */

// --- Canvas Ambient Snow & Cursor Particle Trail Animation ---
(function initParticleCanvas() {
  const canvas = document.getElementById("particleCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Ambient Falling Snowflakes Layer
  const numSnowflakes = 40;
  const snowflakes = [];

  class Snowflake {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -10;
      this.size = Math.random() * 2.5 + 1.2;
      this.speedY = Math.random() * 1.2 + 0.5; // Smooth falling velocity
      this.speedX = Math.random() * 0.6 - 0.3; // Gentle horizontal sway
      this.opacity = Math.random() * 0.6 + 0.35;
      this.swayAngle = Math.random() * Math.PI * 2;
      this.swaySpeed = Math.random() * 0.03 + 0.015;
    }

    update() {
      this.swayAngle += this.swaySpeed;
      this.x += this.speedX + Math.sin(this.swayAngle) * 0.4;
      this.y += this.speedY;

      if (this.y > height + 10 || this.x < -20 || this.x > width + 20) {
        this.reset(false);
      }
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < numSnowflakes; i++) {
    snowflakes.push(new Snowflake());
  }

  // Cursor Trail Particles
  const particles = [];
  const maxParticles = 65;
  let mouse = { x: -1000, y: -1000, isOver: false };

  const particleColors = [
    "#ffffff",
    "#f5f5f5",
    "#e5e5e5",
    "#d4d4d4",
    "#a3a3a3"
  ];

  class TrailParticle {
    constructor(x, y) {
      this.reset(x, y);
    }

    reset(x, y) {
      this.x = x + (Math.random() - 0.5) * 8;
      this.y = y + (Math.random() - 0.5) * 8;
      this.size = Math.random() * 2.5 + 1;
      this.vx = (Math.random() - 0.5) * 0.8;
      this.vy = (Math.random() - 0.5) * 0.8 - 0.3;
      this.alpha = 1;
      this.decay = Math.random() * 0.025 + 0.015;
      this.color = particleColors[Math.floor(Math.random() * particleColors.length)];
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.alpha -= this.decay;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = Math.max(0, this.alpha);
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    }
  }

  function addParticles(x, y, count = 2) {
    for (let i = 0; i < count; i++) {
      if (particles.length < maxParticles) {
        particles.push(new TrailParticle(x, y));
      } else {
        const p = particles.shift();
        p.reset(x, y);
        particles.push(p);
      }
    }
  }

  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.isOver = true;
    addParticles(mouse.x, mouse.y, 2);
  });

  window.addEventListener("mouseleave", () => {
    mouse.isOver = false;
  });

  function animate() {
    ctx.clearRect(0, 0, width, height);

    // 1. Draw Gentle Ambient Snowfall
    for (const flake of snowflakes) {
      flake.update();
      flake.draw();
    }

    // 2. Draw Cursor Particle Trail
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.update();
      if (p.alpha <= 0) {
        particles.splice(i, 1);
      } else {
        p.draw();
      }
    }

    // 3. Draw Cursor Ambient Star Glow
    if (mouse.isOver && mouse.x > 0 && mouse.y > 0) {
      ctx.save();
      const gradient = ctx.createRadialGradient(
        mouse.x, mouse.y, 0,
        mouse.x, mouse.y, 26
      );
      gradient.addColorStop(0, "rgba(255, 255, 255, 0.45)");
      gradient.addColorStop(0.4, "rgba(216, 180, 254, 0.2)");
      gradient.addColorStop(1, "rgba(168, 85, 247, 0)");
      ctx.beginPath();
      ctx.arc(mouse.x, mouse.y, 26, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.restore();
    }

    requestAnimationFrame(animate);
  }

  animate();
})();

// --- Extension Workflow Logic ---

const STORAGE_KEY = "baselineSurveyWorkflowState";

const DEFAULT_STATE = {
  numbers: [],
  currentIndex: 0,
  isRunning: false,
  currentStep: "READY",
  stepDelay: 2,
  loginUsername: "PRF00202",
  loginPassword: "tmp123",
  workflowMode: "beneficiaries",
  results: [],
  logs: []
};

let state = { ...DEFAULT_STATE };
let activeTimer = null;
let activeTimerResolve = null;

const els = {
  statusBadge: document.getElementById("statusBadge"),
  queueCountBadge: document.getElementById("queueCountBadge"),
  fileInput: document.getElementById("fileInput"),
  fileNameLabel: document.getElementById("fileNameLabel"),
  pasteInput: document.getElementById("pasteInput"),
  loadPastedBtn: document.getElementById("loadPastedBtn"),
  stepBadge: document.getElementById("stepBadge"),
  progressText: document.getElementById("progressText"),
  progressBarFill: document.getElementById("progressBarFill"),
  stepDelayInput: document.getElementById("stepDelayInput"),
  loginUsernameInput: document.getElementById("loginUsernameInput"),
  loginPasswordInput: document.getElementById("loginPasswordInput"),
  loginBtn: document.getElementById("loginBtn"),
  workflowMode: document.getElementById("workflowMode"),
  startBtn: document.getElementById("startBtn"),
  pauseBtn: document.getElementById("pauseBtn"),
  skipBtn: document.getElementById("skipBtn"),
  resetBtn: document.getElementById("resetBtn"),
  exportBtn: document.getElementById("exportBtn"),
  clearLogBtn: document.getElementById("clearLogBtn"),
  activityLog: document.getElementById("activityLog")
};

function parseNumbersFromText(rawText, isCsv = false) {
  const cleaned = rawText.replace(/^\uFEFF/, "");
  const lines = cleaned.split(/\r?\n/);
  const extracted = [];

  for (const rawLine of lines) {
    let cell = rawLine.trim();
    if (!cell) continue;

    if (isCsv) {
      if (cell.startsWith('"')) {
        const endQuote = cell.indexOf('"', 1);
        cell = endQuote !== -1 ? cell.slice(1, endQuote) : cell.slice(1);
      } else {
        const commaIdx = cell.indexOf(",");
        if (commaIdx !== -1) {
          cell = cell.slice(0, commaIdx);
        }
      }
      cell = cell.trim();
    }

    if (cell) {
      extracted.push(cell);
    }
  }

  if (
    extracted.length > 1 &&
    /^(number|numbers|mobile|phone|id)$/i.test(extracted[0])
  ) {
    extracted.shift();
  }

  return extracted;
}

async function saveState() {
  await chrome.storage.local.set({ [STORAGE_KEY]: state });
}

async function loadState() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  state = { ...DEFAULT_STATE, ...(data[STORAGE_KEY] || {}), isRunning: false };
}

async function addLog(message, level = "info") {
  const time = new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
  state.logs = [...state.logs, { time, level, message }].slice(-200);
  await saveState();
  render();
}

function render() {
  const total = state.numbers.length;
  const hasNumbers = total > 0;
  const idx = Math.min(state.currentIndex, total);

  els.statusBadge.textContent = state.isRunning ? "Running" : "Idle";
  els.statusBadge.className = `badge ${state.isRunning ? "badge-running" : "badge-idle"}`;

  els.queueCountBadge.textContent = `${total} loaded`;
  els.stepBadge.textContent = state.currentStep || "READY";
  els.stepDelayInput.value = String(state.stepDelay ?? 2);
  els.loginUsernameInput.value = state.loginUsername ?? "PRF00202";
  els.loginPasswordInput.value = state.loginPassword ?? "tmp123";
  if (els.workflowMode) {
    els.workflowMode.value = state.workflowMode || "beneficiaries";
  }

  if (!hasNumbers) {
    els.progressText.textContent = "No numbers loaded yet.";
    els.progressBarFill.style.width = "0%";
  } else if (idx >= total) {
    els.progressText.textContent = `Completed ${total} of ${total} numbers.`;
    els.progressBarFill.style.width = "100%";
  } else {
    const currentNum = state.numbers[idx];
    els.progressText.textContent = `Processing ${idx + 1} of ${total}: ${currentNum}`;
    const pct = Math.round((idx / total) * 100);
    els.progressBarFill.style.width = `${pct}%`;
  }

  els.startBtn.disabled = !hasNumbers || state.isRunning;
  els.pauseBtn.disabled = !state.isRunning;
  els.skipBtn.disabled = !hasNumbers || idx >= total || state.isRunning;
  els.resetBtn.disabled = !hasNumbers || state.isRunning;
  els.exportBtn.disabled = state.results.length === 0;
  els.fileInput.disabled = state.isRunning;
  els.loadPastedBtn.disabled = state.isRunning;
  els.stepDelayInput.disabled = state.isRunning;
  els.loginUsernameInput.disabled = state.isRunning;
  els.loginPasswordInput.disabled = state.isRunning;
  els.loginBtn.disabled = state.isRunning;
  if (els.workflowMode) {
    els.workflowMode.disabled = state.isRunning;
  }

  if (state.logs.length === 0) {
    els.activityLog.innerHTML =
      '<div class="log-entry log-info">Ready. Upload a CSV/TXT or paste numbers to begin.</div>';
  } else {
    const frag = document.createDocumentFragment();
    state.logs.forEach((entry) => {
      const div = document.createElement("div");
      div.className = `log-entry log-${entry.level || "info"}`;
      div.textContent = `[${entry.time}] ${entry.message}`;
      frag.appendChild(div);
    });
    els.activityLog.replaceChildren(frag);
    els.activityLog.scrollTop = els.activityLog.scrollHeight;
  }
}

function cancellableSleep(ms) {
  return new Promise((resolve) => {
    activeTimerResolve = resolve;
    activeTimer = setTimeout(() => {
      activeTimer = null;
      activeTimerResolve = null;
      resolve();
    }, Math.max(0, ms));
  });
}

function cancelSleep() {
  if (activeTimer) {
    clearTimeout(activeTimer);
    activeTimer = null;
  }
  if (activeTimerResolve) {
    activeTimerResolve();
    activeTimerResolve = null;
  }
}

// --- Injected helpers executed directly on active tab ---

function pageInstallDialogOverride() {
  window.__lastAlertMsg = "";
  window.alert = function (msg) {
    console.log("Auto-dismissed alert:", msg);
    window.__lastAlertMsg = String(msg ?? "");
  };
  window.confirm = function (msg) {
    console.log("Auto-confirmed:", msg);
    return true;
  };
}

function pageCheckLoginVisible() {
  const pw = document.querySelector('input[type="password"]');
  if (!pw || pw.disabled) return false;
  const style = window.getComputedStyle(pw);
  return style.display !== "none" && style.visibility !== "hidden" && pw.getClientRects().length > 0;
}

function pagePerformLogin(username, password) {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const pwInput = Array.from(document.querySelectorAll('input[type="password"]')).find(isVisible);
  if (!pwInput) {
    return { ok: false, error: 'Could not find visible password input (input[type="password"]).' };
  }

  const userCandidates = [
    ...document.querySelectorAll('input[name*="user" i], input[id*="user" i], input[placeholder*="user" i]'),
    ...document.querySelectorAll('input[type="text"], input:not([type])')
  ].filter(isVisible);
  const userInput = userCandidates[0];

  if (!userInput) {
    return { ok: false, error: "Could not find visible username input." };
  }

  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  const fillField = (el, val) => {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus();
    if (setter) {
      setter.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
      setter.call(el, val);
    } else {
      el.value = val;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };

  fillField(userInput, username);
  fillField(pwInput, password);

  const scope = pwInput.form || document;
  const submitCandidates = Array.from(
    scope.querySelectorAll('button[type="submit"], input[type="submit"], button, input[type="button"], a')
  ).filter(isVisible);

  const getLabel = (el) => norm(el.innerText || el.textContent || el.value || el.getAttribute("value"));
  const loginBtn =
    submitCandidates.find((el) => el.type === "submit") ||
    submitCandidates.find((el) => {
      const txt = getLabel(el);
      return txt.includes("login") || txt.includes("sign in");
    });

  if (loginBtn) {
    loginBtn.scrollIntoView({ behavior: "smooth", block: "center" });
    loginBtn.click();
    return { ok: true };
  }

  if (pwInput.form) {
    if (typeof pwInput.form.requestSubmit === "function") {
      pwInput.form.requestSubmit();
    } else {
      pwInput.form.submit();
    }
    return { ok: true };
  }

  return { ok: false, error: "Could not find Login / Sign In submit button." };
}

function pageCheckPhoneInput() {
  const el = document.querySelector('input[placeholder*="Phone" i]');
  if (!el || el.disabled) return false;
  const style = window.getComputedStyle(el);
  return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
}

function pageClickByText(targetText, includeContainers = false) {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const needle = norm(targetText);

  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const getLabel = (el) => {
    if (el.tagName === "INPUT") {
      return norm(el.value || el.getAttribute("value") || el.textContent);
    }
    return norm(el.innerText || el.textContent || el.value);
  };

  const primarySelector =
    'a, button, input[type="button"], input[type="submit"], [role="button"], [role="menuitem"], .nav-link';
  const primary = Array.from(document.querySelectorAll(primarySelector)).filter(isVisible);

  let match =
    primary.find((el) => getLabel(el) === needle) ||
    primary.find((el) => getLabel(el).includes(needle));

  if (!match && includeContainers) {
    const containers = Array.from(
      document.querySelectorAll("li, td, span, div, h3, h4, h5, p")
    ).filter(isVisible);
    const matches = containers.filter((el) => getLabel(el).includes(needle));
    if (matches.length > 0) {
      match = matches[matches.length - 1];
    }
  }

  if (!match) {
    return { ok: false, error: `Could not find element containing "${targetText}".` };
  }

  match.scrollIntoView({ behavior: "smooth", block: "center" });
  match.click();
  return { ok: true };
}

function pageEnterPhoneNumber(number) {
  const el = document.querySelector('input[placeholder*="Phone" i]');
  if (!el || el.disabled) {
    return { ok: false, error: 'Could not find input matching input[placeholder*="Phone" i].' };
  }

  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden" || el.getClientRects().length === 0) {
    return { ok: false, error: "Phone input exists but is not visible." };
  }

  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.focus();

  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  if (setter) {
    setter.call(el, "");
    el.dispatchEvent(new Event("input", { bubbles: true }));
    setter.call(el, number);
  } else {
    el.value = "";
    el.value = number;
  }

  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}

async function pageSelectNoAndSubmit() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const selects = Array.from(document.querySelectorAll("select")).filter(isVisible);
  if (selects.length === 0) {
    return { ok: false, error: "No visible <select> dropdown found." };
  }

  const selectEl = selects[0];
  const options = Array.from(selectEl.options);
  const noOption =
    options.find((opt) => norm(opt.textContent) === "no") ||
    options.find((opt) => norm(opt.value) === "no") ||
    options.find(
      (opt) => ["0", "2"].includes(norm(opt.value)) && norm(opt.textContent).includes("no")
    );

  if (!noOption) {
    return { ok: false, error: 'Could not find "No" option in dropdown.' };
  }

  selectEl.scrollIntoView({ behavior: "smooth", block: "center" });
  selectEl.focus();

  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
  if (setter) {
    setter.call(selectEl, noOption.value);
  } else {
    selectEl.value = noOption.value;
  }

  selectEl.dispatchEvent(new Event("input", { bubbles: true }));
  selectEl.dispatchEvent(new Event("change", { bubbles: true }));

  let domMutated = false;
  let formSubmitted = false;
  const parentForm = selectEl.form;

  const onSubmit = () => {
    formSubmitted = true;
  };
  if (parentForm) {
    parentForm.addEventListener("submit", onSubmit, { once: true });
  }

  const observer = new MutationObserver(() => {
    domMutated = true;
  });
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true });
  }

  const enterOpts = {
    key: "Enter",
    code: "Enter",
    keyCode: 13,
    which: 13,
    bubbles: true,
    cancelable: true
  };
  selectEl.dispatchEvent(new KeyboardEvent("keydown", enterOpts));
  selectEl.dispatchEvent(new KeyboardEvent("keypress", enterOpts));
  selectEl.dispatchEvent(new KeyboardEvent("keyup", enterOpts));

  await new Promise((r) => setTimeout(r, 350));
  observer.disconnect();
  if (parentForm) {
    parentForm.removeEventListener("submit", onSubmit);
  }

  if (!domMutated && !formSubmitted) {
    const scope = parentForm || selectEl.parentElement || document;
    const btnCandidates = Array.from(
      scope.querySelectorAll('button, input[type="submit"], input[type="button"]')
    ).filter(isVisible);

    const submitBtn =
      btnCandidates.find((b) => {
        const txt = norm(b.innerText || b.textContent || b.value);
        return (
          b.type === "submit" ||
          txt.includes("submit") ||
          txt.includes("save") ||
          txt.includes("search") ||
          txt.includes("go")
        );
      }) || btnCandidates[0];

    if (submitBtn) {
      submitBtn.scrollIntoView({ behavior: "smooth", block: "center" });
      submitBtn.click();
    } else if (parentForm && typeof parentForm.requestSubmit === "function") {
      try {
        parentForm.requestSubmit();
      } catch (_) { }
    }
  }

  return { ok: true };
}

function pageInspectAndClickDeleteTarget() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  let rows = Array.from(document.querySelectorAll("table tbody tr")).filter(isVisible);
  if (rows.length === 0) {
    rows = Array.from(document.querySelectorAll("table tr")).filter(
      (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
    );
  }

  const clickDeleteInRow = (targetRow, reason, noCount = 0) => {
    targetRow.scrollIntoView({ behavior: "smooth", block: "center" });

    const findDeleteInRow = () => {
      const controls = Array.from(
        targetRow.querySelectorAll('a, button, input[type="button"], input[type="submit"], [role="button"], i, span')
      ).filter(isVisible);

      return (
        controls.find((el) => {
          const hay = norm(
            [
              el.innerText,
              el.textContent,
              el.value,
              el.getAttribute("title"),
              el.getAttribute("aria-label")
            ].join(" ")
          );
          return hay.includes("delete");
        }) || null
      );
    };

    let deleteBtn = findDeleteInRow();
    if (!deleteBtn) {
      const actionToggle = Array.from(
        targetRow.querySelectorAll('a, button, [role="button"], .dropdown-toggle')
      )
        .filter(isVisible)
        .find((el) => {
          const txt = norm(el.innerText || el.textContent || el.getAttribute("title"));
          return txt.includes("action") || el.classList.contains("dropdown-toggle");
        });

      if (actionToggle) {
        actionToggle.click();
        deleteBtn = findDeleteInRow();
      }
    }

    if (!deleteBtn) {
      return {
        status: "NO_DELETE",
        error: `Found "${reason}" row, but no Delete button inside it.`
      };
    }

    deleteBtn.scrollIntoView({ behavior: "smooth", block: "center" });
    deleteBtn.click();
    return { status: "CLICKED_DELETE", reason, noCount };
  };

  // Priority 1: Any "Not Answered" row
  const notAnsweredRow = rows.find((tr) =>
    norm(tr.innerText || tr.textContent).includes("not answered")
  );
  if (notAnsweredRow) {
    return clickDeleteInRow(notAnsweredRow, "Not Answered");
  }

  // Priority 2: Count rows whose cell text is exactly "no" (excluding "Not Answered")
  const noRows = rows.filter((tr) => {
    const rowText = norm(tr.innerText || tr.textContent);
    if (rowText.includes("not answered")) return false;
    const cells = Array.from(tr.querySelectorAll("td"));
    return cells.some((td) => norm(td.innerText || td.textContent) === "no");
  });

  if (noRows.length >= 2) {
    return clickDeleteInRow(noRows[0], "Duplicate No", noRows.length);
  }

  return { status: "CLEAN", noCount: noRows.length };
}

function pageConfirmDelete() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const controls = Array.from(
    document.querySelectorAll('button, input[type="button"], input[type="submit"], a, [role="button"]')
  ).filter(isVisible);

  const getLabel = (el) => norm(el.innerText || el.textContent || el.value || el.getAttribute("value"));
  const priorities = ["confirm delete", "confirm", "yes", "delete"];

  for (const key of priorities) {
    const match =
      controls.find((el) => getLabel(el) === key) ||
      controls.find((el) => getLabel(el).includes(key));
    if (match) {
      match.scrollIntoView({ behavior: "smooth", block: "center" });
      match.click();
      return { ok: true, label: getLabel(match) };
    }
  }

  return { ok: false, error: 'Could not find confirmation button ("Confirm Delete", "Confirm", "Yes", or "Delete").' };
}

function pageCheckGrazingOnlyNo() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const allTables = Array.from(document.querySelectorAll("table")).filter(
    (tbl) => isVisible(tbl) && !tbl.closest("nav, .navbar, header")
  );

  let rows = [];
  for (const tbl of allTables) {
    const bodyRows = Array.from(tbl.querySelectorAll("tbody tr")).filter(isVisible);
    const candidateRows =
      bodyRows.length > 0
        ? bodyRows
        : Array.from(tbl.querySelectorAll("tr")).filter(
          (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
        );
    rows.push(...candidateRows);
  }

  const dataRows = rows.filter((tr) => {
    const tds = Array.from(tr.querySelectorAll("td"));
    if (tds.length === 0) return false;
    const rawTxt = norm(tr.innerText || tr.textContent);
    if (!rawTxt || rawTxt.includes("no data") || rawTxt.includes("no record") || rawTxt.includes("empty")) {
      return false;
    }
    // Filter out rows that only contain buttons/links
    const nonActionClone = tr.cloneNode(true);
    nonActionClone.querySelectorAll("a, button, input, select, option").forEach((n) => n.remove());
    return norm(nonActionClone.innerText || nonActionClone.textContent).length > 0;
  });

  if (dataRows.length === 0) {
    return { onlyNo: false, cellValues: [], reason: "No saved records found in Section 16." };
  }

  const firstRowCells = Array.from(dataRows[0].querySelectorAll("td"))
    .map((td) => td.textContent.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  if (dataRows.length > 1) {
    return {
      onlyNo: false,
      cellValues: firstRowCells,
      reason: `Multiple rows (${dataRows.length}) found.`
    };
  }

  const row = dataRows[0];
  const rowClone = row.cloneNode(true);
  rowClone.querySelectorAll("select, option").forEach((n) => n.remove());
  const rowText = norm(rowClone.innerText || rowClone.textContent);

  const cellNorms = Array.from(row.querySelectorAll("td")).map((td) => norm(td.textContent));
  const hasYes = cellNorms.some((t) => t === "yes") || /\byes\b/i.test(rowText);
  if (hasYes) {
    return {
      onlyNo: false,
      cellValues: firstRowCells,
      reason: "Row contains 'Yes' or other parameters."
    };
  }

  const hasNoCell = cellNorms.some((t) => t === "no");
  const hasNoWord = /\bno\b/i.test(rowText);

  if (hasNoCell || hasNoWord) {
    return { onlyNo: true, cellValues: firstRowCells };
  }

  return {
    onlyNo: false,
    cellValues: firstRowCells,
    reason: `Row does not contain 'No': ${firstRowCells.join(" | ")}`
  };
}

function pageHasSection17() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };
  const all = Array.from(document.querySelectorAll("a, button, li, td, span, div, h3, h4, h5, p")).filter(isVisible);
  return all.some((el) => {
    const t = norm(el.innerText || el.textContent);
    return t.includes("fodder consumption in previous year") || t.startsWith("17.");
  });
}

function pageInspectFodderAndDeleteNonNone() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const tables = Array.from(document.querySelectorAll("table")).filter(
    (tbl) => isVisible(tbl) && !tbl.closest("nav, .navbar, header")
  );

  let rows = [];
  for (const tbl of tables) {
    const bodyRows = Array.from(tbl.querySelectorAll("tbody tr")).filter(
      (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
    );
    const candidateRows =
      bodyRows.length > 0
        ? bodyRows
        : Array.from(tbl.querySelectorAll("tr")).filter(
          (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
        );
    rows.push(...candidateRows);
  }

  const dataRows = rows.filter((tr) => {
    const txt = norm(tr.innerText || tr.textContent);
    return txt && !txt.includes("no data") && !txt.includes("no record") && !txt.includes("empty");
  });

  if (dataRows.length === 0) {
    return { status: "EMPTY" };
  }

  for (const row of dataRows) {
    const tds = Array.from(row.querySelectorAll("td"));
    const firstCell = norm(tds[0]?.innerText || tds[0]?.textContent || "");
    if (firstCell && firstCell !== "none") {
      row.scrollIntoView({ behavior: "smooth", block: "center" });
      const controls = Array.from(
        row.querySelectorAll('a, button, input[type="button"], input[type="submit"], [role="button"]')
      ).filter(isVisible);

      const getLabel = (el) =>
        norm(el.innerText || el.textContent || el.value || el.getAttribute("value") || el.getAttribute("title") || el.getAttribute("aria-label"));

      const delBtn =
        controls.find((el) => getLabel(el) === "delete") ||
        controls.find((el) => getLabel(el).includes("delete"));

      if (!delBtn) {
        return {
          status: "NO_DELETE",
          error: `Found non-"None" row ("${firstCell}"), but no Delete link/button inside it.`
        };
      }

      delBtn.scrollIntoView({ behavior: "smooth", block: "center" });
      delBtn.click();
      return { status: "CLICKED_DELETE", detailsText: firstCell };
    }
  }

  return { status: "HAS_NONE" };
}

function pageIsOnFodderListPage() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };
  const links = Array.from(document.querySelectorAll("a, button")).filter(isVisible);
  return links.some((el) => norm(el.innerText || el.textContent) === "create new");
}

function pageFillFodderNoneAndAdd() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  // 1. Select "None" in dropdown
  const selects = Array.from(document.querySelectorAll("select")).filter(isVisible);
  const targetSelect = selects[0];
  if (!targetSelect) {
    return { ok: false, error: "Could not find visible <select> dropdown in Fodder form." };
  }

  const noneOpt =
    Array.from(targetSelect.options).find((o) => norm(o.textContent) === "none") ||
    Array.from(targetSelect.options).find((o) => norm(o.value) === "none") ||
    Array.from(targetSelect.options).find((o) => norm(o.textContent).includes("none"));

  if (!noneOpt) {
    return { ok: false, error: 'Could not find "None" option in Fodder dropdown.' };
  }

  const selectSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
  if (selectSetter) {
    selectSetter.call(targetSelect, noneOpt.value);
  } else {
    targetSelect.value = noneOpt.value;
  }
  targetSelect.dispatchEvent(new Event("input", { bubbles: true }));
  targetSelect.dispatchEvent(new Event("change", { bubbles: true }));

  // 2. Locate visible text/number inputs (preferring inputs after the <select>)
  const allInputs = Array.from(document.querySelectorAll("input")).filter((el) => {
    if (!isVisible(el)) return false;
    const t = (el.getAttribute("type") || "text").toLowerCase();
    return ["text", "number", "tel", ""].includes(t);
  });

  const afterSelectInputs = allInputs.filter(
    (el) => Boolean(targetSelect.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)
  );
  const inputs = afterSelectInputs.length >= 2 ? afterSelectInputs : allInputs;

  const getContextText = (el) => {
    const labelText = el.labels
      ? Array.from(el.labels).map((l) => l.textContent).join(" ")
      : "";
    const row = el.closest("tr, .form-group, .row, div");
    const adjacentTd = el.closest("td")?.previousElementSibling?.textContent || "";
    const rowText = row && row.querySelectorAll("input").length <= 2 ? row.textContent : "";
    return norm(
      [
        el.name,
        el.id,
        el.placeholder,
        el.getAttribute("aria-label"),
        labelText,
        adjacentTd,
        rowText
      ].join(" ")
    );
  };

  const findInputByKeyword = (keyword, excludeEl = null) =>
    inputs.find((el) => el !== excludeEl && getContextText(el).includes(keyword));

  const inputSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  const setZero = (el) => {
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus();
    if (inputSetter) {
      inputSetter.call(el, "0");
    } else {
      el.value = "0";
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const consumptionInput =
    findInputByKeyword("consumption") || inputs[0];
  if (!consumptionInput) {
    return { ok: false, error: 'Could not find "Consumption" input field.' };
  }
  setZero(consumptionInput);

  const requirementInput =
    findInputByKeyword("requirement", consumptionInput) ||
    inputs.find((el) => el !== consumptionInput);
  if (!requirementInput) {
    return { ok: false, error: 'Could not find "Requirement" input field.' };
  }
  setZero(requirementInput);

  // 3. Click "Add" button
  const btnCandidates = Array.from(
    document.querySelectorAll('button, input[type="button"], input[type="submit"], a')
  ).filter(isVisible);
  const getLabel = (el) => norm(el.innerText || el.textContent || el.value || el.getAttribute("value"));

  const addBtn =
    btnCandidates.find((b) => getLabel(b) === "add") ||
    btnCandidates.find((b) => getLabel(b).includes("add") && !getLabel(b).includes("add new"));

  if (!addBtn) {
    return { ok: false, error: 'Could not find "Add" button in Fodder form.' };
  }

  addBtn.scrollIntoView({ behavior: "smooth", block: "center" });
  addBtn.click();
  return { ok: true };
}

function pageIsLandHoldingReady() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const tables = Array.from(document.querySelectorAll("table")).filter(
    (tbl) => isVisible(tbl) && !tbl.closest("nav, .navbar, header")
  );
  if (tables.length === 0) {
    const bodyText = norm(document.body?.innerText || "");
    if (bodyText.includes("no data available") || bodyText.includes("no record")) {
      return true;
    }
    return false;
  }

  for (const tbl of tables) {
    const dataTrs = Array.from(tbl.querySelectorAll("tr")).filter(
      (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
    );
    if (dataTrs.length > 0) return true;
  }

  const bodyText = norm(document.body?.innerText || "");
  return bodyText.includes("no data") || bodyText.includes("no record");
}

function pageCheckLandHoldingType() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const tables = Array.from(document.querySelectorAll("table")).filter(
    (tbl) => isVisible(tbl) && !tbl.closest("nav, .navbar, header")
  );

  let rows = [];
  let acreIdx = 5;
  let guntaIdx = 6;
  let centsIdx = 7;
  let irrTypeIdx = -1;

  for (const tbl of tables) {
    const headers = Array.from(tbl.querySelectorAll("thead th, tr th")).map((th) =>
      norm(th.innerText || th.textContent)
    );
    const aIdx = headers.findIndex((h) => h.includes("acre"));
    const gIdx = headers.findIndex((h) => h.includes("gunta"));
    const cIdx = headers.findIndex((h) => h.includes("cent"));
    const itIdx = headers.findIndex(
      (h) => h.includes("type of irrigation") || h.includes("irrigation type")
    );
    if (aIdx >= 0) acreIdx = aIdx;
    if (gIdx >= 0) guntaIdx = gIdx;
    if (cIdx >= 0) centsIdx = cIdx;
    if (itIdx >= 0) irrTypeIdx = itIdx;

    const dataTrs = Array.from(tbl.querySelectorAll("tr")).filter(
      (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
    );
    rows.push(...dataTrs);
  }

  const dataRows = rows.filter((tr) => {
    const txt = norm(tr.innerText || tr.textContent);
    return txt && !txt.includes("no data") && !txt.includes("no record") && !txt.includes("empty");
  });

  if (dataRows.length === 0) {
    return {
      detectedMode: "NONE",
      totalAcres: 0,
      borewellNo: "1",
      waterYieldValue: "2",
      rowLogs: [],
      summary: "No saved rows in Section 9."
    };
  }

  let hasIrrigation = false;
  let hasDryland = false;
  let totalAcres = 0;
  const rowLogs = [];
  const seen = [];

  for (const row of dataRows) {
    const rawCells = Array.from(row.querySelectorAll("td")).map((td) =>
      (td.innerText || td.textContent || "").replace(/\s+/g, " ").trim()
    );
    rowLogs.push(rawCells);

    const tds = rawCells.map(norm);
    const acres = parseFloat(tds[acreIdx]) || 0;
    const gunta = parseFloat(tds[guntaIdx]) || 0;
    const cents = parseFloat(tds[centsIdx]) || 0;
    totalAcres += acres + gunta / 40 + cents / 100;

    if (irrTypeIdx >= 0) {
      const irrVal = tds[irrTypeIdx] || "";
      if (irrVal && !["none", "na", "n/a", "-", "no", "0", "nil"].includes(irrVal)) {
        hasIrrigation = true;
        seen.push(irrVal);
      }
    }

    for (const cellText of tds) {
      if (!cellText) continue;
      if (/irrigat|drip|sprinkler/i.test(cellText)) {
        hasIrrigation = true;
        seen.push(cellText);
      } else if (/dry\s*land|rainfed/i.test(cellText)) {
        hasDryland = true;
        seen.push(cellText);
      }
    }
  }

  const borewellNo = totalAcres > 5 ? "2" : "1";
  const waterYieldValue = "2";
  const summary = seen.join(", ") || norm(dataRows[0].innerText);
  if (hasIrrigation) {
    return { detectedMode: "IRRIGATION", totalAcres, borewellNo, waterYieldValue, rowLogs, summary };
  }
  if (hasDryland) {
    return { detectedMode: "DRYLAND", totalAcres, borewellNo, waterYieldValue, rowLogs, summary };
  }
  return { detectedMode: "NONE", totalAcres, borewellNo, waterYieldValue, rowLogs, summary };
}

function pageClickExactBackButton() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const candidates = Array.from(
    document.querySelectorAll('a, button, input[type="button"], input[type="submit"], [role="button"]')
  ).filter(isVisible);

  const getLabel = (el) => norm(el.innerText || el.textContent || el.value || el.getAttribute("value"));
  const backBtn = candidates.find((el) => getLabel(el) === "back");

  if (!backBtn) {
    return { ok: false, error: 'Exact "Back" button not found.' };
  }

  backBtn.scrollIntoView({ behavior: "smooth", block: "center" });
  backBtn.click();
  return { ok: true };
}

function pageIsOnSurveyMenu() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const bodyText = norm(document.body?.innerText || document.body?.textContent || "");
  if (bodyText.includes("having land holding")) {
    return false;
  }
  return bodyText.includes("source of irrigation and quality of water");
}

function pageIsOnSection10Page() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const bodyText = norm(document.body?.innerText || document.body?.textContent || "");
  if (bodyText.includes("having land holding")) {
    return false;
  }
  if (bodyText.includes("grazing cattle on community land")) {
    return false;
  }
  return (
    bodyText.includes("source of irrigation") ||
    bodyText.includes("quality of water") ||
    bodyText.includes("household water source")
  );
}

function pageIsSection10FormVisible() {
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };
  return Array.from(document.querySelectorAll("select")).some(isVisible);
}

function pageReadSection10BottomRow() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const tables = Array.from(document.querySelectorAll("table")).filter(
    (tbl) => isVisible(tbl) && !tbl.closest("nav, .navbar, header")
  );

  for (const tbl of tables) {
    const headers = Array.from(tbl.querySelectorAll("thead th, tr th")).map((th) =>
      norm(th.innerText || th.textContent)
    );
    const bodyRows = Array.from(tbl.querySelectorAll("tbody tr")).filter(
      (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
    );
    const candidateRows =
      bodyRows.length > 0
        ? bodyRows
        : Array.from(tbl.querySelectorAll("tr")).filter(
          (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
        );

    const dataRows = candidateRows.filter((tr) => {
      const txt = norm(tr.innerText || tr.textContent);
      return txt && !txt.includes("no data") && !txt.includes("no record") && !txt.includes("empty");
    });

    if (dataRows.length === 0) continue;

    const firstRow = dataRows[0];
    const cells = Array.from(firstRow.querySelectorAll("td")).map((td) =>
      (td.innerText || td.textContent || "").replace(/\s+/g, " ").trim()
    );

    const litreColIdx = headers.findIndex((h) => /household\s*use|ltr|litre/i.test(h));
    const qualityColIdx = headers.findIndex((h) => /quality/i.test(h));
    const noColIdx = headers.findIndex((h) => /^no\.?$/i.test(h));

    const noValue = noColIdx >= 0 && cells[noColIdx] ? cells[noColIdx] : "";

    // Prefer header-matched column, else 9th <td> (index 8), else last numeric cell
    let litreValue =
      litreColIdx >= 0 && cells[litreColIdx]
        ? cells[litreColIdx]
        : cells.length >= 9 && /^\d+(\.\d+)?$/.test(cells[8])
          ? cells[8]
          : "";
    if (!litreValue) {
      const numericCells = cells.filter((c, idx) => {
        if (idx === 0 && cells.length > 2) return false;
        return /^\d+(\.\d+)?$/.test(c);
      });
      litreValue = numericCells[numericCells.length - 1] || "165";
    }

    let qualityValue =
      qualityColIdx >= 0 && cells[qualityColIdx] ? cells[qualityColIdx] : "";
    if (!qualityValue) {
      qualityValue =
        cells.find((c) => /sweet|salt|salty|brackish|hard|soft|good|poor|potable/i.test(c)) ||
        "";
    }

    return {
      hasExistingRow: true,
      oldRowSignature: norm(firstRow.innerText || firstRow.textContent),
      litreValue,
      qualityValue,
      noValue,
      cells
    };
  }

  return {
    hasExistingRow: false,
    oldRowSignature: "",
    litreValue: "165",
    qualityValue: "",
    noValue: "",
    cells: []
  };
}

function pageFillSection10AndAdd(branch, refValues) {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const getContextText = (el) => {
    const labelText = el.labels
      ? Array.from(el.labels).map((l) => l.textContent).join(" ")
      : "";
    const row = el.closest("tr, .form-group, .row, div");
    const adjacentTd = el.closest("td")?.previousElementSibling?.textContent || "";
    const rowText = row && row.querySelectorAll("select, input").length <= 2 ? row.textContent : "";
    return norm(
      [
        el.name,
        el.id,
        el.placeholder,
        el.getAttribute("aria-label"),
        labelText,
        adjacentTd,
        rowText
      ].join(" ")
    );
  };

  const selects = Array.from(document.querySelectorAll("select")).filter(isVisible);
  if (selects.length < 2) {
    return { ok: false, error: `Expected Section 10 dropdowns, found ${selects.length}.` };
  }

  const waterResourceSelect =
    selects.find((s) => {
      const ctx = getContextText(s);
      return /water\s*(resource|source)/i.test(ctx) && !/household/i.test(ctx);
    }) || selects[0];

  const areaIrrigatedSelect =
    selects.find((s) => s !== waterResourceSelect && /area\s*irrigat/i.test(getContextText(s))) ||
    (selects.length >= 4 ? selects[1] : null);

  const householdWaterSelect =
    selects.find(
      (s) =>
        s !== waterResourceSelect &&
        s !== areaIrrigatedSelect &&
        /household\s*water/i.test(getContextText(s))
    ) ||
    (selects.length >= 4 ? selects[2] : selects.find((s) => s !== waterResourceSelect)) ||
    selects[1];

  const qualitySelect =
    selects.find(
      (s) =>
        s !== waterResourceSelect &&
        s !== areaIrrigatedSelect &&
        s !== householdWaterSelect &&
        /quality/i.test(getContextText(s))
    ) ||
    selects.find(
      (s) => s !== waterResourceSelect && s !== areaIrrigatedSelect && s !== householdWaterSelect
    ) ||
    selects[selects.length - 1] ||
    null;

  const selectSetter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")?.set;
  const pickOption = (sel, matcher, labelDesc) => {
    if (!sel) return false;
    const opts = Array.from(sel.options);
    const match = opts.find((o) => matcher(norm(o.textContent), norm(o.value)));
    if (!match) {
      throw new Error(`Option "${labelDesc}" not found in dropdown.`);
    }
    if (selectSetter) {
      selectSetter.call(sel, match.value);
    } else {
      sel.value = match.value;
    }
    sel.dispatchEvent(new Event("input", { bubbles: true }));
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };

  const inputs = Array.from(document.querySelectorAll("input")).filter((el) => {
    if (!isVisible(el)) return false;
    const t = (el.getAttribute("type") || "text").toLowerCase();
    return ["text", "number", "tel", ""].includes(t);
  });

  const litreInput =
    inputs.find((el) => /household\s*use|litre/i.test(getContextText(el))) || inputs[0] || null;

  const inputSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
  const setInputVal = (el, val) => {
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.focus();
    if (inputSetter) {
      inputSetter.call(el, val);
    } else {
      el.value = val;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.dispatchEvent(new Event("blur", { bubbles: true }));
  };

  try {
    if (branch === "DRYLAND") {
      pickOption(
        waterResourceSelect,
        (t, v) => t === "none" || v === "none" || t.includes("none"),
        "None"
      );
      pickOption(
        householdWaterSelect,
        (t) => t === "public water supply" || t.includes("public water supply"),
        "Public Water Supply"
      );
      if (qualitySelect) {
        pickOption(
          qualitySelect,
          (t) => t === "sweet" || t.includes("sweet"),
          "Sweet"
        );
      }
      if (litreInput) {
        setInputVal(litreInput, String(refValues?.litreValue || "165"));
      }
    } else if (branch === "IRRIGATION") {
      // IRRIGATION branch:
      // Left card: Water source=Borewell, Status=Working, No.=keep, Water table=500, Water yield=1|2, Area irrigated=Kharif
      // Right card: Household Water source=Borewell, Quality=Sweet, Household use (litre)=existing
      pickOption(
        waterResourceSelect,
        (t) => /bore\s*well/i.test(t),
        "Borewell (Water source)"
      );

      const statusSelect = selects.find(
        (s) =>
          s !== waterResourceSelect &&
          s !== areaIrrigatedSelect &&
          s !== householdWaterSelect &&
          s !== qualitySelect &&
          /status/i.test(getContextText(s))
      );
      const statusInput = inputs.find((el) => /status/i.test(getContextText(el)));
      if (statusSelect) {
        pickOption(
          statusSelect,
          (t) => t === "working" || t.includes("working"),
          "Working (Status)"
        );
      } else if (statusInput) {
        setInputVal(statusInput, "Working");
      }

      // Locate the left card ("Irrigation Sources") for positional fallback of No., Water table, Water yield
      const leftCardCandidates = Array.from(
        document.querySelectorAll("fieldset, .card, .panel, div")
      ).filter((el) => {
        if (!isVisible(el)) return false;
        const txt = norm(el.innerText || el.textContent);
        return txt.includes("irrigation sources") && !txt.includes("household water");
      });
      const leftCard =
        leftCardCandidates.length > 0
          ? leftCardCandidates[leftCardCandidates.length - 1]
          : null;

      const leftInputs = leftCard
        ? Array.from(leftCard.querySelectorAll("input")).filter((el) => {
            if (!isVisible(el)) return false;
            const t = (el.getAttribute("type") || "text").toLowerCase();
            return ["text", "number", "tel", ""].includes(t);
          })
        : inputs;

      const noInput =
        leftInputs.find((el) => {
          const ctx = getContextText(el);
          return /\bno\.?\b|ಸಂಖ್ಯೆ|number/i.test(ctx) && !/phone|household|litre|table|yield/i.test(ctx);
        }) || leftInputs[0];
      if (noInput) {
        setInputVal(noInput, String(refValues?.borewellNo || "1"));
      }

      const waterTableInput =
        leftInputs.find((el) => el !== noInput && /water\s*table|feet/i.test(getContextText(el))) ||
        leftInputs[1];
      if (waterTableInput) {
        setInputVal(waterTableInput, "500");
      }

      const waterYieldInput =
        leftInputs.find(
          (el) => el !== noInput && el !== waterTableInput && /water\s*yield|yield|ಇಳುವರಿ/i.test(getContextText(el))
        ) || leftInputs[2];
      if (waterYieldInput) {
        setInputVal(waterYieldInput, String(refValues?.waterYieldValue || "2"));
      }

      if (areaIrrigatedSelect) {
        pickOption(
          areaIrrigatedSelect,
          (t) => t === "kharif" || t.includes("kharif"),
          "Kharif (Area irrigated)"
        );
      }
      pickOption(
        householdWaterSelect,
        (t) => /bore\s*well/i.test(t),
        "Borewell (Household Water source)"
      );
      if (qualitySelect) {
        pickOption(
          qualitySelect,
          (t) => t === "sweet" || t.includes("sweet"),
          "Sweet (Quality of water)"
        );
      }
      if (litreInput) {
        setInputVal(litreInput, String(refValues?.litreValue || "165"));
      }
    } else {
      return { ok: false, error: `Invalid Section 10 mode: ${branch}` };
    }
  } catch (err) {
    return { ok: false, error: err.message };
  }

  const btnCandidates = Array.from(
    document.querySelectorAll('button, input[type="button"], input[type="submit"], a')
  ).filter(isVisible);
  const getLabel = (el) => norm(el.innerText || el.textContent || el.value || el.getAttribute("value"));

  const addBtn =
    btnCandidates.find((b) => getLabel(b) === "add data") ||
    btnCandidates.find((b) => getLabel(b) === "add") ||
    btnCandidates.find((b) => getLabel(b).includes("add data")) ||
    btnCandidates.find((b) => getLabel(b) === "save") ||
    btnCandidates.find((b) => getLabel(b).includes("add") && !getLabel(b).includes("add person"));

  if (!addBtn) {
    return { ok: false, error: 'Could not find "Add Data" / "Add" / "Save" button.' };
  }

  addBtn.scrollIntoView({ behavior: "smooth", block: "center" });
  addBtn.click();
  return { ok: true };
}

function pageDeleteFirstSection10Row() {
  const norm = (s) => (s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const isVisible = (el) => {
    if (!el || el.disabled) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  };

  const tables = Array.from(document.querySelectorAll("table")).filter(
    (tbl) => isVisible(tbl) && !tbl.closest("nav, .navbar, header")
  );

  let dataRows = [];
  for (const tbl of tables) {
    const bodyRows = Array.from(tbl.querySelectorAll("tbody tr")).filter(
      (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
    );
    const candidateRows =
      bodyRows.length > 0
        ? bodyRows
        : Array.from(tbl.querySelectorAll("tr")).filter(
          (tr) => isVisible(tr) && tr.querySelectorAll("td").length > 0
        );
    const valid = candidateRows.filter((tr) => {
      const txt = norm(tr.innerText || tr.textContent);
      return txt && !txt.includes("no data") && !txt.includes("no record") && !txt.includes("empty");
    });
    if (valid.length > 0) {
      dataRows = valid;
      break;
    }
  }

  if (dataRows.length === 0) {
    return { status: "EMPTY" };
  }

  const targetRow = dataRows[0];
  targetRow.scrollIntoView({ behavior: "smooth", block: "center" });
  const controls = Array.from(
    targetRow.querySelectorAll('a, button, input[type="button"], input[type="submit"], [role="button"]')
  ).filter(isVisible);
  const getLabel = (el) =>
    norm(el.innerText || el.textContent || el.value || el.getAttribute("value") || el.getAttribute("title") || el.getAttribute("aria-label"));

  const delBtn =
    controls.find((el) => getLabel(el) === "delete") ||
    controls.find((el) => getLabel(el).includes("delete"));

  if (!delBtn) {
    return { status: "NO_DELETE", error: "Found existing row in Section 10, but no Delete button inside it." };
  }

  delBtn.scrollIntoView({ behavior: "smooth", block: "center" });
  delBtn.click();
  return { status: "CLICKED_DELETE" };
}

async function runExec(tabId, func, args = [], world = "ISOLATED") {
  const results = await chrome.scripting.executeScript({
    target: { tabId },
    world,
    func,
    args
  });
  return results?.[0]?.result;
}

async function waitForTabComplete(tabId, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (!state.isRunning) return;
    try {
      const t = await chrome.tabs.get(tabId);
      if (t && t.status === "complete") {
        return;
      }
    } catch (_) {
      return;
    }
    await cancellableSleep(200);
  }
}

async function pollExec(tabId, func, args, isReady, timeoutMs = 6000) {
  const deadline = Date.now() + timeoutMs;
  let lastRes = null;
  while (state.isRunning && Date.now() < deadline) {
    lastRes = await runExec(tabId, func, args);
    if (isReady(lastRes)) {
      return lastRes;
    }
    await cancellableSleep(300);
  }
  return lastRes;
}

async function returnToBaselineSurvey(tabId, delayMs) {
  try {
    await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
  } catch (_) { }

  try {
    const onPhonePage = await runExec(tabId, pageCheckPhoneInput);
    if (onPhonePage) {
      const clearRes = await runExec(tabId, pageClickByText, ["Clear"]);
      if (clearRes?.ok) {
        await addLog('Clicked "Clear" on Baseline Survey page.', "info");
        await cancellableSleep(delayMs);
        await waitForTabComplete(tabId);
        return true;
      }
    }

    const baseRes = await runExec(tabId, pageClickByText, ["Baseline Survey"]);
    if (baseRes?.ok) {
      await addLog('Returned to "Baseline Survey".', "info");
      await cancellableSleep(delayMs);
      await waitForTabComplete(tabId);
      return true;
    }
  } catch (_) { }

  return false;
}

async function performAutoLogin(tabId, username, password) {
  const delayMs = (Number(state.stepDelay) > 0 ? Number(state.stepDelay) : 2) * 1000;
  try {
    await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
  } catch (_) { }

  const res = await runExec(tabId, pagePerformLogin, [username, password]);
  if (!res?.ok) {
    throw new Error(res?.error || "Auto-login failed.");
  }

  await addLog(`[Login] Auto-login submitted for ${username}`, "success");
  await cancellableSleep(delayMs);
  await waitForTabComplete(tabId);
}

async function runWorkflow2ForNumber(tabId, currentNumber, delayMs, failAndStop) {
  // Step 3: Open Section 16 — "Grazing cattle on community land"
  state.currentStep = "OPEN_GRAZING";
  render();

  try {
    let grazRes = await pollExec(
      tabId,
      pageClickByText,
      ["Grazing cattle on community land", true],
      (r) => Boolean(r?.ok)
    );
    if (!grazRes?.ok) {
      grazRes = await runExec(tabId, pageClickByText, ["16.", true]);
    }
    if (!grazRes?.ok) {
      await failAndStop(grazRes?.error || 'Could not open Section 16 ("Grazing cattle on community land").');
      return false;
    }
    await addLog(`[${currentNumber}] Opened Section 16 (Grazing cattle on community land).`, "info");
  } catch (err) {
    await failAndStop(`Step 3 (Grazing) error: ${err.message}`);
    return false;
  }

  await cancellableSleep(delayMs);
  await waitForTabComplete(tabId);
  if (!state.isRunning) return false;

  // Step 4: Strict check — ONLY "No" recorded vs. any other parameter
  state.currentStep = "CHECK_GRAZING";
  render();

  try {
    const checkRes = await runExec(tabId, pageCheckGrazingOnlyNo);
    await addLog(
      `[${currentNumber}] Section 16 table values: ${JSON.stringify(checkRes?.cellValues || [])}`,
      "info"
    );

    if (!checkRes?.onlyNo) {
      await addLog(
        `[${currentNumber}] Grazing Cattle has other parameters (not strictly 'No'); leaving as-is and skipping to next number.`,
        "warn"
      );
      state.results.push({
        number: currentNumber,
        status: "Skipped (Grazing != No)",
        note: checkRes?.reason || "Not strictly 'No'",
        timestamp: new Date().toISOString()
      });
      state.currentIndex += 1;
      await saveState();
      if (state.currentIndex < state.numbers.length && state.isRunning) {
        await returnToBaselineSurvey(tabId, delayMs);
      }
      return true;
    }
    await addLog(
      `[${currentNumber}] Section 16 confirmed as 'No' -> proceeding to Section 17.`,
      "info"
    );
  } catch (err) {
    await failAndStop(`Step 4 (Grazing check) error: ${err.message}`);
    return false;
  }

  // Return to the 25-section survey page so Section 17 is visible
  try {
    let section17Visible = await runExec(tabId, pageHasSection17);
    if (!section17Visible) {
      let backRes = await runExec(tabId, pageClickByText, ["Back to List"]);
      if (!backRes?.ok) {
        backRes = await runExec(tabId, pageClickByText, ["Back"]);
      }

      if (backRes?.ok) {
        await cancellableSleep(delayMs);
        await waitForTabComplete(tabId);
        section17Visible = await runExec(tabId, pageHasSection17);
      }
    }

    if (!section17Visible && state.isRunning) {
      await returnToBaselineSurvey(tabId, delayMs);
      const phoneVisible = await runExec(tabId, pageCheckPhoneInput);
      if (phoneVisible) {
        await runExec(tabId, pageEnterPhoneNumber, [currentNumber]);
        await runExec(tabId, pageClickByText, ["Add Person Details"]);
        await cancellableSleep(delayMs);
        await waitForTabComplete(tabId);
      }
    }
  } catch (_) { }
  if (!state.isRunning) return false;

  // Step 5: Open Section 17 — "Fodder consumption in previous year"
  state.currentStep = "OPEN_FODDER";
  render();

  try {
    let fodderRes = await pollExec(
      tabId,
      pageClickByText,
      ["Fodder consumption in previous year", true],
      (r) => Boolean(r?.ok)
    );
    if (!fodderRes?.ok) {
      fodderRes = await runExec(tabId, pageClickByText, ["17.", true]);
    }
    if (!fodderRes?.ok) {
      await failAndStop(fodderRes?.error || 'Could not open Section 17 ("Fodder consumption in previous year").');
      return false;
    }
    await addLog(`[${currentNumber}] Opened Section 17 (Fodder consumption in previous year).`, "info");
  } catch (err) {
    await failAndStop(`Step 5 (Fodder) error: ${err.message}`);
    return false;
  }

  await cancellableSleep(delayMs);
  await waitForTabComplete(tabId);
  if (!state.isRunning) return false;

  // Step 6: Click "Back to List" if present, then inspect table
  state.currentStep = "CHECK_FODDER";
  render();

  try {
    let listBtn = await runExec(tabId, pageClickByText, ["Back to List"]);
    if (!listBtn?.ok) {
      listBtn = await runExec(tabId, pageClickByText, ["List"]);
    }
    if (listBtn?.ok) {
      await cancellableSleep(delayMs);
      await waitForTabComplete(tabId);
      if (!state.isRunning) return false;
    }

    // 1. Loop to delete any non-"None" rows (max 10 iterations safety guard)
    const MAX_FODDER_DELETES = 10;
    let fodderDeleteCount = 0;
    let tableStatus = null;

    while (state.isRunning) {
      if (fodderDeleteCount >= MAX_FODDER_DELETES) {
        await addLog(
          `[${currentNumber}] Reached Section 17 delete safety limit (${MAX_FODDER_DELETES}); moving on.`,
          "warn"
        );
        tableStatus = await runExec(tabId, pageInspectFodderAndDeleteNonNone);
        break;
      }

      await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
      tableStatus = await runExec(tabId, pageInspectFodderAndDeleteNonNone);

      if (tableStatus?.status === "NO_DELETE") {
        await failAndStop(tableStatus.error || 'Could not click Delete on non-"None" row.');
        return false;
      }

      if (tableStatus?.status !== "CLICKED_DELETE") {
        break;
      }

      fodderDeleteCount += 1;
      await addLog(
        `[${currentNumber}] Deleting non-"None" Fodder row ("${tableStatus.detailsText}") (#${fodderDeleteCount})...`,
        "info"
      );

      await cancellableSleep(delayMs);
      await waitForTabComplete(tabId);
      if (!state.isRunning) return false;

      // If Delete navigated to a separate confirmation page (Create New not visible), confirm delete
      const backOnList = await runExec(tabId, pageIsOnFodderListPage);
      if (!backOnList) {
        await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
        const confRes = await pollExec(
          tabId,
          pageConfirmDelete,
          [],
          (r) => Boolean(r?.ok),
          4000
        );
        if (confRes?.ok) {
          await addLog(`[${currentNumber}] Confirmed Fodder delete ("${confRes.label}").`, "info");
          await cancellableSleep(delayMs);
          await waitForTabComplete(tabId);
          if (!state.isRunning) return false;
        }
      }
    }

    if (!state.isRunning) return false;

    // 2. Check if "None" now exists or create it
    if (tableStatus?.status === "HAS_NONE") {
      await addLog(`[${currentNumber}] 'None' already present in Fodder; leaving as-is.`, "info");
      state.results.push({
        number: currentNumber,
        status: "Completed",
        note: fodderDeleteCount > 0
          ? `Deleted ${fodderDeleteCount} non-None row(s); 'None' already present`
          : "'None' already present in Fodder",
        timestamp: new Date().toISOString()
      });
      state.currentIndex += 1;
      await saveState();
      if (state.currentIndex < state.numbers.length && state.isRunning) {
        await returnToBaselineSurvey(tabId, delayMs);
      }
      return true;
    }

    // Table has no "None" row (empty) -> Click "Create New" -> Select "None", 0, 0 -> Add
    let createBtn = await runExec(tabId, pageClickByText, ["Create New"]);
    if (!createBtn?.ok) {
      createBtn = await runExec(tabId, pageClickByText, ["Add New"]);
    }
    if (createBtn?.ok) {
      await addLog(`[${currentNumber}] Clicked "Create New" in Section 17.`, "info");
      await cancellableSleep(delayMs);
      await waitForTabComplete(tabId);
      if (!state.isRunning) return false;
    }

    try {
      await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
    } catch (_) { }

    const fillRes = await pollExec(
      tabId,
      pageFillFodderNoneAndAdd,
      [],
      (r) => Boolean(r?.ok),
      5000
    );
    if (!fillRes?.ok) {
      await failAndStop(fillRes?.error || "Failed to add 'None' (0, 0) in Fodder.");
      return false;
    }

    await addLog(`[${currentNumber}] Added Fodder 'None' (Consumption=0, Requirement=0).`, "success");
  } catch (err) {
    await failAndStop(`Step 6 (Fodder check/add) error: ${err.message}`);
    return false;
  }

  await cancellableSleep(delayMs);
  await waitForTabComplete(tabId);
  if (!state.isRunning) return false;

  // Step 7: Return to Baseline Survey & Proceed
  state.currentStep = "RETURN_BASELINE";
  render();

  state.results.push({
    number: currentNumber,
    status: "Completed",
    note: "Added Fodder 'None' (0, 0)",
    timestamp: new Date().toISOString()
  });
  state.currentIndex += 1;
  await saveState();
  await addLog(
    `Completed ${currentNumber} (${state.currentIndex}/${state.numbers.length}).`,
    "success"
  );

  if (state.currentIndex < state.numbers.length && state.isRunning) {
    await returnToBaselineSurvey(tabId, delayMs);
  }
  return true;
}

async function runWorkflow3ForNumber(tabId, currentNumber, delayMs, failAndStop) {
  // Step 3: Open Section 9 — "Land Holding"
  state.currentStep = "OPEN_LAND_HOLDING";
  render();

  try {
    let sec9Res = await pollExec(
      tabId,
      pageClickByText,
      ["Land Holding", true],
      (r) => Boolean(r?.ok)
    );
    if (!sec9Res?.ok) {
      sec9Res = await runExec(tabId, pageClickByText, ["9.", true]);
    }
    if (!sec9Res?.ok) {
      await failAndStop(sec9Res?.error || 'Could not open Section 9 ("Land Holding").');
      return false;
    }
    await addLog(`[${currentNumber}] Opened Section 9 (Land Holding).`, "info");
  } catch (err) {
    await failAndStop(`Step 3 (Land Holding) error: ${err.message}`);
    return false;
  }

  await cancellableSleep(delayMs);
  await waitForTabComplete(tabId);
  if (!state.isRunning) return false;

  // Step 4: Wait for Land Holding table to fully render, then inspect ALL rows
  state.currentStep = "CHECK_LAND_TYPE";
  render();

  let detectedMode = "NONE";
  let totalAcres = 0;
  let borewellNo = "1";
  let waterYieldValue = "2";
  try {
    await pollExec(tabId, pageIsLandHoldingReady, [], (r) => r === true, 8000);
    await cancellableSleep(800);
    if (!state.isRunning) return false;

    const landRes = await runExec(tabId, pageCheckLandHoldingType);
    detectedMode = landRes?.detectedMode || "NONE";
    totalAcres = Number(landRes?.totalAcres || 0);
    borewellNo = landRes?.borewellNo || (totalAcres > 5 ? "2" : "1");
    waterYieldValue = landRes?.waterYieldValue || "2";

    const rowLogs = Array.isArray(landRes?.rowLogs) ? landRes.rowLogs : [];
    for (let i = 0; i < rowLogs.length; i += 1) {
      await addLog(
        `[${currentNumber}] Sec 9 Row ${i + 1}: [${rowLogs[i].join(", ")}]`,
        "info"
      );
    }

    await addLog(
      `[${currentNumber}] FINAL LAND DECISION: ${detectedMode} | Total Acres: ${totalAcres.toFixed(2)}`,
      "info"
    );

    if (detectedMode === "NONE") {
      await addLog(
        `[${currentNumber}] No Dryland or Irrigation found; skipping to next number.`,
        "warn"
      );
      state.results.push({
        number: currentNumber,
        status: "Skipped (No Dryland/Irrigation)",
        note: landRes?.summary || "No Dryland or Irrigation found",
        timestamp: new Date().toISOString()
      });
      state.currentIndex += 1;
      await saveState();
      if (state.currentIndex < state.numbers.length && state.isRunning) {
        await returnToBaselineSurvey(tabId, delayMs);
      }
      return true;
    }

    state.lastLandDecision = {
      number: currentNumber,
      detectedMode,
      totalAcres,
      borewellNo,
      waterYieldValue
    };
    await saveState();

    if (detectedMode === "IRRIGATION") {
      await addLog(
        `[${currentNumber}] Total Acres: ${totalAcres.toFixed(2)} -> No. = ${borewellNo}, Water yield = ${waterYieldValue}`,
        "info"
      );
    }
  } catch (err) {
    await failAndStop(`Step 4 (Land Holding check) error: ${err.message}`);
    return false;
  }

  // Return to 25-section survey page and verify we left Land Holding
  try {
    let onMenu = await runExec(tabId, pageIsOnSurveyMenu);
    if (!onMenu) {
      const backRes = await runExec(tabId, pageClickExactBackButton);
      if (backRes?.ok) {
        await addLog(`[${currentNumber}] Clicked "Back" button; waiting for 25-section menu...`, "info");
        onMenu = await pollExec(tabId, pageIsOnSurveyMenu, [], (r) => r === true, 8000);
      }
    }

    if (!onMenu && state.isRunning) {
      await addLog(`[${currentNumber}] Returning via Baseline Survey to reload 25-section menu...`, "info");
      await returnToBaselineSurvey(tabId, delayMs);
      const phoneReady = await pollExec(tabId, pageCheckPhoneInput, [], (r) => r === true, 6000);
      if (phoneReady) {
        await runExec(tabId, pageEnterPhoneNumber, [currentNumber]);
        await runExec(tabId, pageClickByText, ["Add Person Details"]);
        onMenu = await pollExec(tabId, pageIsOnSurveyMenu, [], (r) => r === true, 8000);
      }
    }

    if (!onMenu) {
      await failAndStop("Could not return to 25-section survey menu after Land Holding.");
      return false;
    }
  } catch (err) {
    await failAndStop(`Return to survey menu error: ${err.message}`);
    return false;
  }
  if (!state.isRunning) return false;

  // Step 5: Open Section 10 — "Source of irrigation and quality of water"
  state.currentStep = "OPEN_WATER_SOURCE";
  render();

  try {
    const sec10Res = await pollExec(
      tabId,
      pageClickByText,
      ["Source of irrigation and quality of water", true],
      (r) => Boolean(r?.ok),
      6000
    );
    if (!sec10Res?.ok) {
      await failAndStop(
        sec10Res?.error || 'Could not click "Source of irrigation and quality of water".'
      );
      return false;
    }

    const onSec10 = await pollExec(tabId, pageIsOnSection10Page, [], (r) => r === true, 8000);
    if (!onSec10) {
      await failAndStop("Clicked Section 10, but Section 10 page did not load (still on previous page).");
      return false;
    }
    await addLog(`[${currentNumber}] Opened Section 10 (Water Source & Quality).`, "info");
  } catch (err) {
    await failAndStop(`Step 5 (Section 10) error: ${err.message}`);
    return false;
  }

  await cancellableSleep(delayMs);
  if (!state.isRunning) return false;

  // Step 6A: Read existing bottom row values FIRST
  state.currentStep = "READ_WATER_ROW";
  render();

  let refValues = { hasExistingRow: false, oldRowSignature: "", litreValue: "165", qualityValue: "", noValue: "", borewellNo, waterYieldValue };
  try {
    refValues = await runExec(tabId, pageReadSection10BottomRow);
    refValues.borewellNo = borewellNo;
    refValues.waterYieldValue = waterYieldValue;
    if (refValues?.hasExistingRow) {
      await addLog(
        `[${currentNumber}] Read existing row (Litre=${refValues.litreValue}, Quality=${refValues.qualityValue || "N/A"}).`,
        "info"
      );
    }
  } catch (err) {
    await failAndStop(`Step 6A (Read bottom row) error: ${err.message}`);
    return false;
  }

  // Step 6B: Delete existing bottom row(s) BEFORE filling/adding new data
  if (refValues?.hasExistingRow) {
    state.currentStep = "DELETE_OLD_WATER_ROW";
    render();

    try {
      for (let attempt = 0; attempt < 5 && state.isRunning; attempt += 1) {
        await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
        const delRes = await runExec(tabId, pageDeleteFirstSection10Row);

        if (delRes?.status === "EMPTY") {
          break;
        }
        if (delRes?.status === "NO_DELETE") {
          await failAndStop(delRes.error || "Could not delete existing Section 10 row.");
          return false;
        }
        if (delRes?.status === "CLICKED_DELETE") {
          await addLog(`[${currentNumber}] Deleted existing Section 10 row before adding new data.`, "info");
          await cancellableSleep(delayMs);
          await waitForTabComplete(tabId);
          if (!state.isRunning) return false;

          const stillForm = await runExec(tabId, pageIsSection10FormVisible);
          if (!stillForm) {
            await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
            const confRes = await pollExec(
              tabId,
              pageConfirmDelete,
              [],
              (r) => Boolean(r?.ok),
              3500
            );
            if (confRes?.ok) {
              await addLog(`[${currentNumber}] Confirmed delete ("${confRes.label}").`, "info");
              await cancellableSleep(delayMs);
              await waitForTabComplete(tabId);
            }
          }
        }
      }
    } catch (err) {
      await failAndStop(`Step 6B (Delete existing row) error: ${err.message}`);
      return false;
    }
  }
  if (!state.isRunning) return false;

  // Step 6C: Fill Section 10 form & click "Add Data"
  state.currentStep = "FILL_WATER_SOURCE";
  render();

  try {
    const formVisible = await runExec(tabId, pageIsSection10FormVisible);
    if (!formVisible) {
      let createBtn = await runExec(tabId, pageClickByText, ["Create New"]);
      if (!createBtn?.ok) {
        createBtn = await runExec(tabId, pageClickByText, ["Add New"]);
      }
      if (createBtn?.ok) {
        await addLog(`[${currentNumber}] Clicked "Create New" in Section 10.`, "info");
        await cancellableSleep(delayMs);
        await waitForTabComplete(tabId);
        if (!state.isRunning) return false;
      }
    }

    await addLog(`[${currentNumber}] Executing Section 10 using mode: ${detectedMode}`, "info");
    await runExec(tabId, pageInstallDialogOverride, [], "MAIN");
    const fillRes = await pollExec(
      tabId,
      pageFillSection10AndAdd,
      [detectedMode, refValues],
      (r) => Boolean(r?.ok),
      5000
    );
    if (!fillRes?.ok) {
      await failAndStop(fillRes?.error || "Failed to fill Section 10 and click Add Data.");
      return false;
    }

    await addLog(
      `[${currentNumber}] Submitted new Section 10 row (${detectedMode === "DRYLAND" ? "Dryland -> None / Public Water Supply / Sweet" : `Irrigation -> Borewell / No=${borewellNo} / Yield=${waterYieldValue}`}).`,
      "info"
    );
  } catch (err) {
    await failAndStop(`Step 6C (Fill Section 10) error: ${err.message}`);
    return false;
  }

  await cancellableSleep(delayMs);
  await waitForTabComplete(tabId);
  if (!state.isRunning) return false;

  // Step 8: Return to Baseline Survey & Repeat
  state.currentStep = "RETURN_BASELINE";
  render();

  state.results.push({
    number: currentNumber,
    status: "Completed",
    note: `Workflow 3 (${detectedMode}, ${totalAcres.toFixed(2)} ac) updated Section 10`,
    timestamp: new Date().toISOString()
  });
  state.currentIndex += 1;
  await saveState();
  await addLog(
    `Completed ${currentNumber} (${state.currentIndex}/${state.numbers.length}).`,
    "success"
  );

  if (state.currentIndex < state.numbers.length && state.isRunning) {
    await returnToBaselineSurvey(tabId, delayMs);
  }
  return true;
}

async function startAutomationLoop() {
  if (state.isRunning || state.numbers.length === 0) return;

  if (state.currentIndex >= state.numbers.length) {
    state.currentIndex = 0;
  }

  state.isRunning = true;
  state.currentStep = "STARTING";
  await saveState();
  render();
  await addLog("Starting automation...", "info");

  try {
    while (state.isRunning && state.currentIndex < state.numbers.length) {
      const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (!tab || !tab.id) {
        await addLog("No active browser tab found.", "error");
        break;
      }

      const currentNumber = state.numbers[state.currentIndex];
      const delayMs = (Number(state.stepDelay) > 0 ? Number(state.stepDelay) : 2) * 1000;

      const failAndStop = async (msg) => {
        await addLog(`[${currentNumber}] ${msg}`, "error");
        state.results.push({
          number: currentNumber,
          status: "Failed",
          note: msg,
          timestamp: new Date().toISOString()
        });
        await saveState();
      };

      try {
        await runExec(tab.id, pageInstallDialogOverride, [], "MAIN");
      } catch (_) { }

      // Auto-login check before processing each number
      try {
        const onLoginPage = await runExec(tab.id, pageCheckLoginVisible);
        if (onLoginPage) {
          state.currentStep = "AUTO_LOGIN";
          render();
          await performAutoLogin(tab.id, state.loginUsername, state.loginPassword);
          if (!state.isRunning) break;
        }
      } catch (err) {
        await failAndStop(`Auto-login error: ${err.message}`);
        break;
      }

      // Step 1: Ensure we are on Baseline Survey
      state.currentStep = "GOTO_BASELINE";
      render();

      try {
        const phoneVisible = await runExec(tab.id, pageCheckPhoneInput);
        if (!phoneVisible) {
          const baseRes = await runExec(tab.id, pageClickByText, ["Baseline Survey"]);
          if (!baseRes?.ok) {
            await failAndStop(baseRes?.error || 'Could not click "Baseline Survey".');
            break;
          }
          await addLog(`[${currentNumber}] Clicked "Baseline Survey".`, "info");
          await cancellableSleep(delayMs);
          await waitForTabComplete(tab.id);
          if (!state.isRunning) break;
        }
      } catch (err) {
        await failAndStop(`Step 1 error: ${err.message}`);
        break;
      }

      // Step 2: Enter Phone Number & Click "Add Person Details"
      state.currentStep = "ENTER_NUMBER";
      render();

      try {
        const enterRes = await runExec(tab.id, pageEnterPhoneNumber, [currentNumber]);
        if (!enterRes?.ok) {
          await failAndStop(enterRes?.error || "Could not enter phone number.");
          break;
        }
        await addLog(`[${currentNumber}] Entered phone number.`, "info");

        const addRes = await runExec(tab.id, pageClickByText, ["Add Person Details"]);
        if (!addRes?.ok) {
          await failAndStop(addRes?.error || 'Could not click "Add Person Details".');
          break;
        }
        await addLog(`[${currentNumber}] Clicked "Add Person Details".`, "info");
      } catch (err) {
        await failAndStop(`Step 2 error: ${err.message}`);
        break;
      }

      await cancellableSleep(delayMs);
      await waitForTabComplete(tab.id);
      if (!state.isRunning) break;

      if (state.workflowMode === "grazing_fodder") {
        const ok = await runWorkflow2ForNumber(tab.id, currentNumber, delayMs, failAndStop);
        if (!ok) break;
        continue;
      }

      if (state.workflowMode === "land_water") {
        const ok = await runWorkflow3ForNumber(tab.id, currentNumber, delayMs, failAndStop);
        if (!ok) break;
        continue;
      }

      // Step 3: Open "Beneficiaries Details" (Section 23)
      state.currentStep = "OPEN_BENEFICIARIES";
      render();

      try {
        const benRes = await pollExec(
          tab.id,
          pageClickByText,
          ["Beneficiaries Details", true],
          (r) => Boolean(r?.ok)
        );
        if (!benRes?.ok) {
          await failAndStop(benRes?.error || 'Could not find "Beneficiaries Details".');
          break;
        }
        await addLog(`[${currentNumber}] Opened "Beneficiaries Details".`, "info");
      } catch (err) {
        await failAndStop(`Step 3 error: ${err.message}`);
        break;
      }

      await cancellableSleep(delayMs);
      await waitForTabComplete(tab.id);
      if (!state.isRunning) break;

      // Step 4: Select "No" in Dropdown & Submit/Enter
      state.currentStep = "SELECT_NO";
      render();

      try {
        const selRes = await pollExec(
          tab.id,
          pageSelectNoAndSubmit,
          [],
          (r) => Boolean(r?.ok)
        );
        if (!selRes?.ok) {
          await failAndStop(selRes?.error || 'Could not select "No" in dropdown.');
          break;
        }
        await addLog(`[${currentNumber}] Selected "No" in dropdown and submitted.`, "info");
      } catch (err) {
        await failAndStop(`Step 4 error: ${err.message}`);
        break;
      }

      await cancellableSleep(delayMs);
      await waitForTabComplete(tab.id);
      if (!state.isRunning) break;

      // Steps 5 & 6: Iterative Cleanup Loop
      const MAX_DELETES_PER_NUMBER = 5;
      let deleteCount = 0;
      let cleanupFailed = false;

      while (state.isRunning) {
        if (deleteCount >= MAX_DELETES_PER_NUMBER) {
          await addLog(
            `[${currentNumber}] Reached safety limit (${MAX_DELETES_PER_NUMBER} deletes); returning to Baseline Survey.`,
            "warn"
          );
          break;
        }

        state.currentStep = "CLEANUP_SCAN";
        render();

        try {
          await runExec(tab.id, pageInstallDialogOverride, [], "MAIN");
          const scanRes = await runExec(tab.id, pageInspectAndClickDeleteTarget);

          if (scanRes?.status === "CLEAN") {
            await addLog(
              `[${currentNumber}] Table clean (0 'Not Answered', ${scanRes.noCount} 'No' row).`,
              "info"
            );
            break;
          }

          if (scanRes?.status !== "CLICKED_DELETE") {
            await failAndStop(scanRes?.error || "Failed to inspect/delete table row.");
            cleanupFailed = true;
            break;
          }

          deleteCount += 1;
          await addLog(
            `[${currentNumber}] Delete #${deleteCount} (${scanRes.reason}) -> confirming...`,
            "info"
          );
        } catch (err) {
          await failAndStop(`Cleanup scan error: ${err.message}`);
          cleanupFailed = true;
          break;
        }

        await cancellableSleep(delayMs);
        await waitForTabComplete(tab.id);
        if (!state.isRunning) break;

        state.currentStep = "CONFIRM_DELETE";
        render();

        try {
          await runExec(tab.id, pageInstallDialogOverride, [], "MAIN");
          const confRes = await pollExec(
            tab.id,
            pageConfirmDelete,
            [],
            (r) => Boolean(r?.ok)
          );
          if (!confRes?.ok) {
            await failAndStop(confRes?.error || "Could not confirm deletion.");
            cleanupFailed = true;
            break;
          }
          await addLog(`[${currentNumber}] Confirmed delete ("${confRes.label}").`, "info");
        } catch (err) {
          await failAndStop(`Confirm delete error: ${err.message}`);
          cleanupFailed = true;
          break;
        }

        await cancellableSleep(delayMs);
        await waitForTabComplete(tab.id);
        if (!state.isRunning) break;
      }

      if (cleanupFailed || !state.isRunning) {
        break;
      }

      // Step 7: Return to Baseline Survey & Proceed
      state.currentStep = "RETURN_BASELINE";
      render();

      state.results.push({
        number: currentNumber,
        status: "Completed",
        note: deleteCount > 0 ? `Deleted ${deleteCount} row(s)` : "Already clean (0 deleted)",
        timestamp: new Date().toISOString()
      });
      state.currentIndex += 1;
      await saveState();
      await addLog(
        `Completed ${currentNumber} (${state.currentIndex}/${state.numbers.length}).`,
        "success"
      );

      if (state.currentIndex < state.numbers.length && state.isRunning) {
        await returnToBaselineSurvey(tab.id, delayMs);
      }
    }

    if (state.isRunning && state.currentIndex >= state.numbers.length) {
      await addLog("Workflow finished for all numbers!", "success");
    }
  } finally {
    state.isRunning = false;
    state.currentStep = state.currentIndex >= state.numbers.length ? "DONE" : "READY";
    await saveState();
    render();
  }
}

async function loadQueue(numbers, sourceLabel) {
  if (numbers.length === 0) {
    await addLog(`No valid numbers found in ${sourceLabel}.`, "warn");
    return;
  }

  state.numbers = numbers;
  state.currentIndex = 0;
  state.currentStep = "READY";
  state.isRunning = false;
  state.results = [];
  await saveState();
  await addLog(`Loaded ${numbers.length} number(s) from ${sourceLabel}.`, "success");
}

function exportResultsCsv(results) {
  const escapeCell = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const header = "Number,Status,Note,Timestamp";
  const rows = results.map((r) =>
    [
      escapeCell(r.number),
      escapeCell(r.status),
      escapeCell(r.note),
      escapeCell(r.timestamp)
    ].join(",")
  );
  const csv = [header, ...rows].join("\r\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "baseline-survey-results.csv";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function bindEvents() {
  els.fileInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const isCsv = file.name.toLowerCase().endsWith(".csv");
      const numbers = parseNumbersFromText(text, isCsv);
      els.fileNameLabel.textContent = file.name;
      await loadQueue(numbers, file.name);
    } catch (err) {
      await addLog(`Failed to read file: ${err.message}`, "error");
    } finally {
      e.target.value = "";
    }
  });

  els.loadPastedBtn.addEventListener("click", async () => {
    const numbers = parseNumbersFromText(els.pasteInput.value, false);
    await loadQueue(numbers, "pasted text");
  });

  els.stepDelayInput.addEventListener("change", async () => {
    const val = Number(els.stepDelayInput.value);
    state.stepDelay = Number.isFinite(val) && val >= 0.5 ? val : 2;
    await saveState();
    render();
  });

  const saveCredentials = async () => {
    state.loginUsername = els.loginUsernameInput.value.trim() || "PRF00202";
    state.loginPassword = els.loginPasswordInput.value;
    await saveState();
  };
  els.loginUsernameInput.addEventListener("change", saveCredentials);
  els.loginPasswordInput.addEventListener("change", saveCredentials);

  if (els.workflowMode) {
    els.workflowMode.addEventListener("change", async () => {
      state.workflowMode = els.workflowMode.value;
      await saveState();
    });
  }

  els.loginBtn.addEventListener("click", async () => {
    await saveCredentials();
    try {
      const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (!tab || !tab.id) {
        await addLog("[Login] No active browser tab found.", "error");
        return;
      }
      await performAutoLogin(tab.id, state.loginUsername, state.loginPassword);
    } catch (err) {
      await addLog(`[Login] ${err.message}`, "error");
    }
  });

  els.startBtn.addEventListener("click", startAutomationLoop);

  els.pauseBtn.addEventListener("click", async () => {
    state.isRunning = false;
    cancelSleep();
    await saveState();
    await addLog("Automation paused by user.", "warn");
  });

  els.skipBtn.addEventListener("click", async () => {
    if (state.currentIndex < state.numbers.length) {
      const skippedNum = state.numbers[state.currentIndex];
      state.results.push({
        number: skippedNum,
        status: "Skipped",
        note: "Skipped by user",
        timestamp: new Date().toISOString()
      });
      state.currentIndex += 1;
      await saveState();
      await addLog(`Skipped ${skippedNum}.`, "warn");
    }
  });

  els.resetBtn.addEventListener("click", async () => {
    state.isRunning = false;
    cancelSleep();
    state.currentIndex = 0;
    state.currentStep = "READY";
    state.results = [];
    await saveState();
    await addLog("Workflow reset to first number.", "info");
  });

  els.exportBtn.addEventListener("click", async () => {
    if (state.results.length > 0) {
      exportResultsCsv(state.results);
      await addLog(`Exported ${state.results.length} result(s) to CSV.`, "info");
    }
  });

  els.clearLogBtn.addEventListener("click", async () => {
    state.logs = [];
    await saveState();
    render();
  });
}

async function init() {
  await loadState();
  bindEvents();
  render();
}

init();
