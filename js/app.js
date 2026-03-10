import { complexityText, linearSearch, binarySearch, runMeasuredSearch, sorterMap } from "./analysis.js";
import { buildAlgorithmDemo } from "./algorithms.js";
import { clearElement, createMetricCard, createSessionCard, qs, setStatus } from "./dom.js";
import { getSessionLog, loadRecords, loadTheme, normalizeRecord, saveRecords, saveTheme } from "./storage.js";
import { animateBars, drawDistribution, drawOverviewSparkline, drawTimeSeries } from "./visualization.js";

const records = loadRecords();

const applyTheme = () => {
  document.documentElement.setAttribute("data-theme", loadTheme());
};

const toggleTheme = () => {
  const nextTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", nextTheme);
  saveTheme(nextTheme);
};

const summarizeRecords = () => {
  const athleteCount = new Set(records.map((record) => record.athleteID)).size;
  const meanHeartRate = records.reduce((sum, record) => sum + record.heartRate, 0) / Math.max(records.length, 1);
  const peakPower = Math.max(...records.map((record) => record.powerOutput), 0);
  return { totalRecords: records.length, athleteCount, meanHeartRate: meanHeartRate.toFixed(1), peakPower };
};

const simulateSensorStream = async () => {
  const stream = [];
  const base = records[records.length - 1]?.signalValue || 100;
  const callbacks = Array.from({ length: 8 }, (_, index) => () => ({ timestamp: new Date(Date.now() + index * 1000).toISOString(), signalValue: Number((base + Math.sin(index) * 12 + index * 2).toFixed(2)) }));
  for (const callback of callbacks) {
    const sample = await new Promise((resolve) => { setTimeout(() => resolve(callback()), 140); });
    stream.push(sample);
  }
  return stream;
};

const initOverview = () => {
  const statsNode = qs("#overviewStats");
  const spark = qs("#overviewSparkline");
  if (!statsNode || !spark) return;
  const summary = summarizeRecords();
  clearElement(statsNode);
  statsNode.append(
    createMetricCard("Stored records", String(summary.totalRecords)),
    createMetricCard("Tracked athletes", String(summary.athleteCount)),
    createMetricCard("Average HR", `${summary.meanHeartRate} bpm`),
    createMetricCard("Session log", getSessionLog().updatedAt ? "Persisted" : "Initialized")
  );
  drawOverviewSparkline(spark, records);
};

const initDashboard = () => {
  const summary = summarizeRecords();
  const metricMap = { "#metricRecords": summary.totalRecords, "#metricAthletes": summary.athleteCount, "#metricHeartRate": `${summary.meanHeartRate} bpm`, "#metricPower": `${summary.peakPower} W` };
  Object.entries(metricMap).forEach(([selector, value]) => {
    const node = qs(selector);
    if (node) node.textContent = String(value);
  });
  const sessionCards = qs("#sessionCards");
  if (sessionCards) {
    clearElement(sessionCards);
    records.slice(-4).reverse().forEach((record) => sessionCards.appendChild(createSessionCard(record)));
  }
  const breakdown = qs("#sensorBreakdown");
  if (breakdown) {
    const counts = records.reduce((acc, record) => {
      acc[record.sensorType] = (acc[record.sensorType] || 0) + 1;
      return acc;
    }, {});
    clearElement(breakdown);
    Object.entries(counts).forEach(([label, count]) => {
      const card = document.createElement("div");
      card.className = "breakdown-card animate-rise";
      card.innerHTML = `<p>${label}</p><strong>${count} records</strong>`;
      breakdown.appendChild(card);
    });
  }
  drawTimeSeries(qs("#dashboardTrendChart"), records, "heartRate", "#48d7ca");
  const notificationPanel = qs("#notificationPanel");
  if (notificationPanel) {
    notificationPanel.innerHTML = `
      <div class="notice-card animate-rise">Local repository active with ${records.length} normalized records.</div>
      <div class="notice-card animate-rise">Binary search and sort modules ready for demonstration.</div>
      <div class="notice-card animate-rise">Theme state stored in localStorage for persistent scientific dashboard viewing.</div>
    `;
  }
  qs("#simulateStream")?.addEventListener("click", async () => {
    const status = qs("#streamStatus");
    setStatus(status, "Starting asynchronous sensor simulation...");
    const syntheticStream = await simulateSensorStream();
    drawTimeSeries(qs("#dashboardTrendChart"), syntheticStream, "signalValue", "#00a6a6");
    setStatus(status, `Stream completed with ${syntheticStream.length} buffered samples.`, "success");
  });
};

const validateRecord = (formData) => {
  ["signalValue", "heartRate", "powerOutput"].forEach((field) => {
    if (Number.isNaN(Number(formData[field]))) throw new Error(`Invalid numeric value for ${field}.`);
  });
  if (Number.isNaN(new Date(formData.timestamp).getTime())) throw new Error("Invalid timestamp.");
  const duplicate = records.some((record) => record.sessionID === formData.sessionID && record.athleteID === formData.athleteID && record.timestamp === formData.timestamp);
  if (duplicate) throw new Error("Duplicate record detected.");
};

const initUpload = () => {
  const form = qs("#recordForm");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    event.stopPropagation();
    const status = qs("#formMessage");
    if (!form.checkValidity()) {
      form.classList.add("was-validated");
      setStatus(status, "Please resolve the highlighted validation errors.", "error");
      return;
    }
    const raw = Object.fromEntries(new FormData(form).entries());
    try {
      validateRecord(raw);
      const normalized = normalizeRecord({ ...raw, sessionDuration: Math.max(12, Math.round((Number(raw.powerOutput) + Number(raw.heartRate)) / 18)) });
      records.push(normalized);
      saveRecords(records);
      form.reset();
      form.classList.remove("was-validated");
      setStatus(status, `Stored record ${normalized.sessionID} for ${normalized.athleteID}.`, "success");
    } catch (error) {
      setStatus(status, error.message, "error");
    }
  });
};

const initDataset = () => {
  const tableBody = qs("#datasetTableBody");
  if (!tableBody) return;
  const count = qs("#datasetCount");
  const filterNode = qs("#datasetFilter");
  const sensorFilterNode = qs("#datasetSensorFilter");
  const render = () => {
    const textFilter = (filterNode?.value || "").trim().toLowerCase();
    const sensorFilter = sensorFilterNode?.value || "";
    const filtered = records.filter((record) => {
      const haystack = `${record.sessionID} ${record.athleteID} ${record.sensorType} ${record.exerciseType} ${record.metadataTags.join(" ")}`.toLowerCase();
      return (!textFilter || haystack.includes(textFilter)) && (!sensorFilter || record.sensorType === sensorFilter);
    });
    clearElement(tableBody);
    filtered.forEach((record) => {
      const row = document.createElement("tr");
      row.innerHTML = `<td>${record.sessionID}</td><td>${record.athleteID}</td><td>${record.sensorType}</td><td>${record.sensorPlacement}</td><td>${new Date(record.timestamp).toLocaleString()}</td><td>${record.signalValue}</td><td>${record.heartRate}</td><td>${record.powerOutput}</td><td>${record.exerciseType}</td>`;
      tableBody.appendChild(row);
    });
    if (count) count.textContent = `${filtered.length} records`;
  };
  filterNode?.addEventListener("input", render);
  sensorFilterNode?.addEventListener("change", render);
  qs("#clearDatasetFilters")?.addEventListener("click", () => {
    if (filterNode) filterNode.value = "";
    if (sensorFilterNode) sensorFilterNode.value = "";
    render();
  });
  render();
};

const initAnalysis = () => {
  const searchResults = qs("#searchResults");
  if (!searchResults) return;
  const renderSearch = (label, data, elapsed) => {
    searchResults.innerHTML = `<div class="status-line">${label} completed in ${elapsed.toFixed(3)} ms with ${data.comparisons} comparisons.</div><div class="status-line">${data.complexity === "O(log n)" ? complexityText.binary : complexityText.linear}</div><div class="panel-card"><strong>Matches: ${data.matches.length}</strong><p>${data.matches.map((record) => `${record.sessionID} / ${record.athleteID} / ${record.sensorType}`).join("<br>") || "No match found."}</p></div>`;
  };
  qs("#runLinearSearch")?.addEventListener("click", () => {
    const field = qs("#searchField")?.value || "athleteID";
    const value = qs("#searchValue")?.value || "";
    const { result, duration } = runMeasuredSearch(linearSearch, records, field, value);
    renderSearch("Linear search", result, duration);
  });
  qs("#runBinarySearch")?.addEventListener("click", () => {
    const field = qs("#searchField")?.value || "athleteID";
    const value = qs("#searchValue")?.value || "";
    const { result, duration } = runMeasuredSearch(binarySearch, records, field, value);
    renderSearch("Binary search", result, duration);
  });
  qs("#runSortVisualization")?.addEventListener("click", async () => {
    const field = qs("#sortField")?.value || "heartRate";
    const algorithm = qs("#sortAlgorithm")?.value || "bubbleSort";
    const runner = sorterMap[algorithm];
    const { frames, complexity } = runner(records.map((record) => ({ ...record })), field);
    const complexityNode = qs("#sortComplexity");
    if (complexityNode) complexityNode.textContent = `${algorithm} executed with expected runtime ${complexity}.`;
    await animateBars(qs("#sortBars"), frames.slice(0, 24), field);
  });
};

const initVisualizations = () => {
  if (!qs("#heartRateChart")) return;
  drawTimeSeries(qs("#heartRateChart"), records, "heartRate", "#00a6a6");
  drawTimeSeries(qs("#powerChart"), records, "powerOutput", "#163b65");
  drawDistribution(qs("#distributionChart"), records);
};

const initAlgorithms = () => {
  if (!qs("#listDemo")) return;
  const demo = buildAlgorithmDemo(records);
  qs("#listDemo").innerHTML = `<div class="status-line">List ADT size: ${demo.list.size}</div><div class="panel-card"><strong>Singly linked list</strong><p>${demo.linked.singly.join("<br>")}</p></div><div class="panel-card"><strong>Doubly linked list</strong><p>${demo.linked.doubly.join("<br>")}</p></div><div class="panel-card"><strong>Circular linked list</strong><p>${demo.linked.circular.join(" -> ")}</p></div>`;
  qs("#stackQueueDemo").innerHTML = `<div class="panel-card"><strong>Infix to postfix</strong><p>${demo.stackQueue.postfix}</p></div><div class="panel-card"><strong>Balanced symbols</strong><p>${demo.stackQueue.balanced}</p></div><div class="panel-card"><strong>Postfix evaluation</strong><p>${demo.stackQueue.expressionValue}</p></div><div class="panel-card"><strong>Queue stream</strong><p>${demo.stackQueue.queue.join(", ")}</p></div><div class="panel-card"><strong>Circular buffer</strong><p>${demo.stackQueue.circularQueue.join(", ")}</p></div>`;
  qs("#hashDemo").innerHTML = `<div class="panel-card"><strong>Hash keys</strong><p>${demo.hash.athleteKeys.join(", ")}</p></div><div class="panel-card"><strong>Sample lookup</strong><p>${demo.hash.sampleLookup?.sessionID || "N/A"}</p></div><div class="panel-card"><strong>Load factor</strong><p>${demo.hash.loadFactor}</p></div>`;
  qs("#heapDemo").innerHTML = demo.heap.ranked.map((item, index) => `<div class="panel-card"><strong>Rank ${index + 1}</strong><p>${item.value}</p></div>`).join("");
};

document.addEventListener("DOMContentLoaded", () => {
  applyTheme();
  qs("#themeToggle")?.addEventListener("click", toggleTheme);
  initOverview();
  initDashboard();
  initUpload();
  initDataset();
  initAnalysis();
  initVisualizations();
  initAlgorithms();
});
