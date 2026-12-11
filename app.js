const INITIAL_STATE = {
  day: 1,
  hunger: 72,
  energy: 68,
  happiness: 82,
  hygiene: 64,
};

const actions = {
  eat: {
    title: "Snack secured!",
    message: "Bob ate a suspiciously crunchy sandwich. It was probably fine.",
    icon: "🍕",
    changes: { hunger: 18, hygiene: -4, happiness: 2 },
  },
  sleep: {
    title: "A most excellent nap.",
    message: "Bob dreamed about being a duck. He woke up feeling important.",
    icon: "🌙",
    changes: { energy: 22, hunger: -6 },
  },
  play: {
    title: "High score!",
    message: "Bob played a game with a suspiciously loud soundtrack.",
    icon: "🎮",
    changes: { happiness: 17, energy: -10, hunger: -4 },
  },
  shower: {
    title: "Fresh as a daisy.",
    message: "Bob discovered that shampoo is not a beverage.",
    icon: "🚿",
    changes: { hygiene: 24, energy: -5, happiness: 3 },
  },
};

const events = [
  {
    title: "A surprise package!",
    message: "It contains one sock and a coupon for absolutely nothing.",
    icon: "📦",
    changes: { happiness: 8 },
  },
  {
    title: "Tiny inconvenience.",
    message: "Bob stepped on a Lego. The house has not forgiven him.",
    icon: "🧱",
    changes: { happiness: -8, energy: -3 },
  },
  {
    title: "Excellent weather!",
    message: "Bob went outside and remembered that the sun exists.",
    icon: "☀️",
    changes: { happiness: 6, hygiene: -3 },
  },
  {
    title: "A mysterious noise.",
    message: "It was the fridge. Bob is not ready to investigate.",
    icon: "👂",
    changes: { energy: -5 },
  },
];

const statNames = ["hunger", "energy", "happiness", "hygiene"];
const storageKey = "bob-simulator-state";

const elements = {
  bob: document.querySelector("#bob"),
  day: document.querySelector("#day-count"),
  score: document.querySelector("#score"),
  mood: document.querySelector("#mood-bubble"),
  eventIcon: document.querySelector("#event-icon"),
  eventTitle: document.querySelector("#event-title"),
  eventMessage: document.querySelector("#event-message"),
  modal: document.querySelector("#game-over-modal"),
  gameOverMessage: document.querySelector("#game-over-message"),
  actionButtons: [...document.querySelectorAll("[data-action]")],
};

let state = loadState();

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || !statNames.every((name) => Number.isFinite(saved[name]))) {
      return { ...INITIAL_STATE };
    }

    return {
      day: Math.max(1, Number(saved.day) || 1),
      hunger: clamp(saved.hunger),
      energy: clamp(saved.energy),
      happiness: clamp(saved.happiness),
      hygiene: clamp(saved.hygiene),
    };
  } catch {
    return { ...INITIAL_STATE };
  }
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function clamp(value) {
  return Math.min(100, Math.max(0, Number(value) || 0));
}

function applyChanges(changes) {
  Object.entries(changes).forEach(([stat, amount]) => {
    state[stat] = clamp(state[stat] + amount);
  });
}

function getScore() {
  return Math.round(
    statNames.reduce((total, stat) => total + state[stat], 0) / statNames.length,
  );
}

function getMood() {
  const score = getScore();
  if (score >= 80) return { text: "Thriving!", className: "happy" };
  if (score >= 55) return { text: "Feeling okay!", className: "" };
  if (score >= 30) return { text: "A bit rough...", className: "tired" };
  return { text: "Help, please!", className: "sad" };
}

function render() {
  elements.day.textContent = state.day;
  elements.score.textContent = getScore();

  statNames.forEach((stat) => {
    document.querySelector(`#${stat}-value`).textContent = `${Math.round(state[stat])}%`;
    document.querySelector(`#${stat}-bar`).style.width = `${state[stat]}%`;
  });

  const mood = getMood();
  elements.mood.textContent = mood.text;
  elements.bob.className = `bob ${mood.className}`.trim();

  const isGameOver = statNames.some((stat) => state[stat] <= 0);
  elements.actionButtons.forEach((button) => {
    button.disabled = isGameOver;
  });

  if (isGameOver) {
    const failedStat = statNames.find((stat) => state[stat] <= 0);
    elements.gameOverMessage.textContent = `Bob's ${failedStat} reached zero on day ${state.day}.`;
    elements.modal.hidden = false;
  } else {
    elements.modal.hidden = true;
  }

  saveState();
}

function showEvent({ title, message, icon }) {
  elements.eventTitle.textContent = title;
  elements.eventMessage.textContent = message;
  elements.eventIcon.textContent = icon;
}

function takeAction(actionName) {
  const action = actions[actionName];
  applyChanges(action.changes);
  showEvent(action);
  render();
}

function advanceDay() {
  if (statNames.some((stat) => state[stat] <= 0)) return;

  state.day += 1;
  applyChanges({ hunger: -10, energy: -8, happiness: -5, hygiene: -6 });

  const event = events[Math.floor(Math.random() * events.length)];
  applyChanges(event.changes);
  showEvent(event);
  render();
}

function resetGame() {
  state = { ...INITIAL_STATE };
  elements.eventIcon.textContent = "💬";
  elements.eventTitle.textContent = "Bob is ready.";
  elements.eventMessage.textContent = "Choose an activity to begin his very important day.";
  render();
}

elements.actionButtons.forEach((button) => {
  button.addEventListener("click", () => takeAction(button.dataset.action));
});

document.querySelector("#new-day-button").addEventListener("click", advanceDay);
document.querySelector("#reset-button").addEventListener("click", resetGame);
document.querySelector("#restart-button").addEventListener("click", resetGame);

render();
