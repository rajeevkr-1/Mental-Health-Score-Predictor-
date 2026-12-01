// Change this if your server runs on a different port (e.g. uvicorn --port 2200).
const API_BASE = "http://127.0.0.1:8000";

const form = document.getElementById("form");
const result = document.getElementById("result");
const bar = document.getElementById("bar");
const scoreEl = document.getElementById("score");
const verdictEl = document.getElementById("verdict");
const msgEl = document.getElementById("msg");
const btn = document.getElementById("submitBtn");
const btnText = document.getElementById("btnText");
const errorBox = document.getElementById("errorBox");
const CIRC = 2 * Math.PI * 85;
let countTimer = null;

const INTS = ["age", "daily_unlocks"];
const FLOATS = ["avg_daily_usage_hours", "study_hours", "physical_activity_hours", "sleep_hours_per_night"];

function setState(state) {
  result.className = "result state-" + state;
  form.classList.toggle("loading", state === "loading");
  btn.disabled = state === "loading";
  btnText.textContent = state === "loading" ? "Analyzing…" : "Predict my score";
}

function showError(text) {
  errorBox.textContent = text;
  errorBox.classList.add("show");
}

function band(score) {
  if (score >= 7) return { color: "var(--good)", title: "Doing well", text: "Your habits point to a healthy balance. Keep protecting your sleep and activity time." };
  if (score >= 5) return { color: "var(--mid)", title: "Somewhat balanced", text: "There is room to improve. Small changes to screen time, sleep, or movement can help." };
  return { color: "var(--low)", title: "Worth some attention", text: "Your routine suggests strain. Consider cutting screen time and talking to someone you trust." };
}

function animateScore(target) {
  clearInterval(countTimer);
  const start = performance.now(), dur = 1200;
  countTimer = setInterval(() => {
    const t = Math.min((performance.now() - start) / dur, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    scoreEl.textContent = (target * eased).toFixed(1);
    if (t === 1) { clearInterval(countTimer); scoreEl.textContent = target.toFixed(2).replace(/0$/, ""); }
  }, 30);
}

function showResult(score) {
  const b = band(score);
  setState("done");
  verdictEl.textContent = b.title;
  msgEl.textContent = b.text;
  bar.style.stroke = b.color;
  bar.style.strokeDashoffset = CIRC; // reset, then fill
  requestAnimationFrame(() => requestAnimationFrame(() => {
    bar.style.strokeDashoffset = CIRC * (1 - Math.max(0, Math.min(score, 10)) / 10);
  }));
  animateScore(score);
  if (window.matchMedia("(max-width: 880px)").matches) result.scrollIntoView({ behavior: "smooth", block: "center" });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.classList.remove("show");

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const fd = new FormData(form);
  const payload = {};
  for (const [k, v] of fd.entries()) {
    payload[k] = INTS.includes(k) ? parseInt(v, 10) : FLOATS.includes(k) ? parseFloat(v) : v.trim();
  }

  setState("loading");
  scoreEl.textContent = "–";
  verdictEl.textContent = "Analyzing your answers…";
  msgEl.textContent = "This only takes a moment.";

  try {
    const res = await fetch(API_BASE + "/predict", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      let detail = "The server returned an error (" + res.status + ").";
      try {
        const err = await res.json();
        if (Array.isArray(err.detail)) {
          detail = err.detail.map(d => (d.loc || []).slice(1).join(".") + ": " + d.msg).join("; ");
        } else if (err.detail) detail = String(err.detail);
      } catch (_) {}
      throw new Error(detail);
    }

    const data = await res.json();
    showResult(Number(data.predicted_mental_health_score));
  } catch (err) {
    setState("error");
    verdictEl.textContent = "Couldn't get a prediction";
    msgEl.textContent = "Check the details below and try again.";
    const offline = err instanceof TypeError;
    showError(offline
      ? "Could not reach the API at " + API_BASE + ". Make sure uvicorn is running and the port in API_BASE matches."
      : err.message);
  }
});
