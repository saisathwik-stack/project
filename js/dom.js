export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export const clearElement = (node) => {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
};

export const createMetricCard = (label, value) => {
  const card = document.createElement("div");
  card.className = "stats-item animate-rise";
  const title = document.createElement("p");
  title.textContent = label;
  const strong = document.createElement("strong");
  strong.textContent = value;
  card.append(title, strong);
  return card;
};

export const createSessionCard = (record) => {
  const card = document.createElement("article");
  card.className = "session-card animate-rise";
  card.innerHTML = `<h3>${record.sessionID}</h3><p>${record.athleteID} · ${record.exerciseType}</p><small>${record.sensorType} | HR ${record.heartRate} bpm | ${record.powerOutput} W</small>`;
  return card;
};

export const setStatus = (node, message, tone = "") => {
  if (!node) {
    return;
  }
  node.textContent = message;
  node.classList.remove("error", "success");
  if (tone) {
    node.classList.add(tone);
  }
};
