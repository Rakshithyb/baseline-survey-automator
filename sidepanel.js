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
