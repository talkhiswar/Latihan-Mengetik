const level = document.querySelector("#level");
const startButton = document.querySelector("#start");
const resetButton = document.querySelector("#reset");
const typingInput = document.querySelector("#typing");
const target = document.querySelector("#target");
const message = document.querySelector("#message");
const timeDisplay = document.querySelector("#time");
const speedDisplay = document.querySelector("#speed");
const accuracyDisplay = document.querySelector("#accuracy");

let startedAt = 0;
let elapsedMs = 0;
let timerId = null;
let isRunning = false;

function renderTarget(value) {
  typingInput.maxLength = value.length;
  target.replaceChildren(...Array.from(value, (character) => {
    const span = document.createElement("span");
    span.textContent = character;
    return span;
  }));
}

function formatTime(milliseconds) {
  const seconds = Math.floor(milliseconds / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function updateStats() {
  if (isRunning) elapsedMs = Date.now() - startedAt;
  const typed = typingInput.value;
  const expected = level.value;
  let correct = 0;

  Array.from(target.children).forEach((character, index) => {
    character.className = "";
    if (index < typed.length) {
      if (typed[index] === expected[index]) {
        character.classList.add("correct");
        correct += 1;
      } else {
        character.classList.add("incorrect");
      }
    } else if (index === typed.length && isRunning) {
      character.classList.add("current");
    }
  });

  const minutes = elapsedMs / 60000;
  const wordsPerMinute = minutes > 0 ? Math.round((correct / 5) / minutes) : 0;
  const accuracy = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
  timeDisplay.textContent = formatTime(elapsedMs);
  speedDisplay.textContent = `${wordsPerMinute} KPM`;
  accuracyDisplay.textContent = `${accuracy}%`;

  if (typed === expected && isRunning) {
    finishExercise();
  }
}

function finishExercise() {
  isRunning = false;
  clearInterval(timerId);
  timerId = null;
  typingInput.disabled = true;
  level.disabled = false;
  resetButton.disabled = false;
  message.textContent = "Hebat! Kalimat selesai. Coba ulangi untuk meningkatkan hasilmu.";
  message.classList.add("success");
  updateStats();
}

function startExercise() {
  if (isRunning) return;
  typingInput.value = "";
  typingInput.disabled = false;
  level.disabled = true;
  startButton.disabled = true;
  resetButton.disabled = false;
  message.textContent = "Mulai mengetik! Fokus pada ketepatan.";
  message.classList.remove("success");
  elapsedMs = 0;
  startedAt = Date.now();
  isRunning = true;
  updateStats();
  timerId = setInterval(updateStats, 250);
  typingInput.focus();
}

function resetExercise() {
  clearInterval(timerId);
  timerId = null;
  isRunning = false;
  elapsedMs = 0;
  typingInput.value = "";
  typingInput.disabled = true;
  level.disabled = false;
  startButton.disabled = false;
  resetButton.disabled = true;
  message.textContent = "Pilih kalimat, lalu tekan “Mulai latihan”.";
  message.classList.remove("success");
  updateStats();
}

level.addEventListener("change", () => renderTarget(level.value));
startButton.addEventListener("click", startExercise);
resetButton.addEventListener("click", resetExercise);
typingInput.addEventListener("input", updateStats);
typingInput.addEventListener("paste", (event) => event.preventDefault());
renderTarget(level.value);
