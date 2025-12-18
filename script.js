// MindClear breathing app
// The goal of this script is to stay approachable: everything is split into
// small, well-named functions and heavily commented for learners.

// --- DOM references --------------------------------------------------------
const circle = document.getElementById("breathCircle");
const cueText = document.getElementById("cueText");
const modeSelect = document.getElementById("modeSelect");
const startButton = document.getElementById("startButton");
const resetButton = document.getElementById("resetButton");
const soundButton = document.getElementById("soundButton");
const sessionCountLabel = document.getElementById("sessionCount");
const statusText = document.getElementById("statusText");
const ambientAudio = document.getElementById("ambientAudio");

// --- Configuration ---------------------------------------------------------
const STORAGE_KEY = "mindclear_session_count";

// Each mode describes a loop of phases. Every phase has:
// label: text cue shown to the user
// duration: seconds to wait before moving to the next phase
// scale: how much the circle should grow/shrink (1 == original size)
const MODES = {
  calm: {
    name: "Calm (4-7-8)",
    phases: [
      { label: "Inhale", duration: 4, scale: 1.2 },
      { label: "Hold", duration: 7, scale: 1.3 },
      { label: "Exhale", duration: 8, scale: 0.9 },
    ],
  },
  focus: {
    name: "Focus (Box)",
    phases: [
      { label: "Inhale", duration: 4, scale: 1.2 },
      { label: "Hold", duration: 4, scale: 1.3 },
      { label: "Exhale", duration: 4, scale: 0.9 },
      { label: "Hold", duration: 4, scale: 1.0 },
    ],
  },
};

// --- State -----------------------------------------------------------------
let sessionCount = 0; // stored in localStorage
let running = false; // are we currently running a breathing loop?
let phaseIndex = 0; // which phase in the current mode is active?
let phaseTimeout = null; // reference to the timeout driving the animation

// --- Local storage helpers -------------------------------------------------
function loadSessionCount() {
  const stored = Number(localStorage.getItem(STORAGE_KEY));
  sessionCount = Number.isFinite(stored) ? stored : 0;
  updateSessionLabel();
}

function saveSessionCount() {
  localStorage.setItem(STORAGE_KEY, String(sessionCount));
}

function updateSessionLabel() {
  sessionCountLabel.textContent = sessionCount.toString();
}

// --- Breathing loop --------------------------------------------------------
function startBreathing() {
  if (running) return; // ignore double clicks
  running = true;
  phaseIndex = 0;
  statusText.textContent = `Running ${MODES[modeSelect.value].name}`;
  startButton.textContent = "Pause";
  runPhase();
}

function pauseBreathing() {
  running = false;
  clearTimeout(phaseTimeout);
  statusText.textContent = "Paused. Press start to resume.";
  startButton.textContent = "Start";
}

function resetBreathing() {
  pauseBreathing();
  cueText.textContent = "Ready";
  circle.style.setProperty("--scale", 1);
  statusText.textContent = "Press start to begin.";
}

function toggleBreathing() {
  if (running) {
    pauseBreathing();
  } else {
    startBreathing();
  }
}

function runPhase() {
  if (!running) return;

  const mode = MODES[modeSelect.value];
  const phase = mode.phases[phaseIndex];

  cueText.textContent = phase.label;
  circle.style.setProperty("--scale", phase.scale);

  // Schedule next phase using setTimeout
  phaseTimeout = setTimeout(() => {
    phaseIndex += 1;

    // Completed all phases -> one session finished
    if (phaseIndex >= mode.phases.length) {
      phaseIndex = 0;
      sessionCount += 1;
      updateSessionLabel();
      saveSessionCount();
      statusText.textContent = `Completed session #${sessionCount}. Keep going?`;
    }

    runPhase();
  }, phase.duration * 1000);
}

// --- Ambient sound ---------------------------------------------------------
let soundEnabled = false;

function toggleSound() {
  soundEnabled = !soundEnabled;
  soundButton.textContent = soundEnabled ? "Sound On" : "Sound Off";
  if (soundEnabled) {
    ambientAudio.volume = 0.3;
    ambientAudio
      .play()
      .then(() => {
        statusText.textContent = "Ambient sound playing.";
      })
      .catch(() => {
        statusText.textContent = "Audio blocked. Tap again to enable.";
        soundEnabled = false;
        soundButton.textContent = "Sound Off";
      });
  } else {
    ambientAudio.pause();
    ambientAudio.currentTime = 0;
  }
}

// --- Event listeners -------------------------------------------------------
startButton.addEventListener("click", toggleBreathing);
resetButton.addEventListener("click", resetBreathing);
soundButton.addEventListener("click", toggleSound);

modeSelect.addEventListener("change", () => {
  // If the user switches modes mid-session, reset to avoid confusion.
  resetBreathing();
  statusText.textContent = `Mode changed to ${MODES[modeSelect.value].name}.`;
});

// --- Init ------------------------------------------------------------------
loadSessionCount();
resetBreathing();


