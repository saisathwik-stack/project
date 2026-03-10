const linePalette = { heart: "#00a6a6", power: "#163b65", overview: "#48d7ca" };
const getCanvasContext = (canvas) => canvas?.getContext("2d");

const drawAxes = (ctx, width, height, padding) => {
  ctx.strokeStyle = "rgba(120, 150, 180, 0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding, padding);
  ctx.lineTo(padding, height - padding);
  ctx.lineTo(width - padding, height - padding);
  ctx.stroke();
};

const plotLine = (ctx, values, options = {}) => {
  if (!ctx || values.length === 0) return;
  const { width, height } = ctx.canvas;
  const padding = 32;
  ctx.clearRect(0, 0, width, height);
  drawAxes(ctx, width, height, padding);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  ctx.strokeStyle = options.color || linePalette.heart;
  ctx.lineWidth = 3;
  ctx.beginPath();
  values.forEach((value, index) => {
    const x = padding + (index / Math.max(values.length - 1, 1)) * (width - padding * 2);
    const y = height - padding - ((value - min) / range) * (height - padding * 2);
    if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.stroke();
};

export const drawOverviewSparkline = (canvas, records) => { plotLine(getCanvasContext(canvas), records.map((record) => record.signalValue), { color: linePalette.overview }); };
export const drawTimeSeries = (canvas, records, field, color) => { plotLine(getCanvasContext(canvas), records.map((record) => Number(record[field] ?? 0)), { color }); };

export const drawDistribution = (svg, records) => {
  if (!svg) return;
  const counts = records.reduce((accumulator, record) => {
    accumulator[record.sensorType] = (accumulator[record.sensorType] || 0) + 1;
    return accumulator;
  }, {});
  const entries = Object.entries(counts);
  if (entries.length === 0) { svg.innerHTML = ""; return; }
  const width = 800;
  const height = 320;
  const padding = 56;
  const max = Math.max(...entries.map(([, count]) => count));
  const barWidth = (width - padding * 2) / entries.length - 20;
  svg.innerHTML = `<defs><linearGradient id="distributionGradient" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#7be0ff"></stop><stop offset="100%" stop-color="#00a6a6"></stop></linearGradient></defs><line class="distribution-axis" x1="${padding}" y1="${height - padding}" x2="${width - padding}" y2="${height - padding}"></line><line class="distribution-axis" x1="${padding}" y1="${padding}" x2="${padding}" y2="${height - padding}"></line>`;
  entries.forEach(([label, count], index) => {
    const x = padding + index * (barWidth + 20) + 10;
    const barHeight = ((height - padding * 2) * count) / max;
    const y = height - padding - barHeight;
    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("class", "distribution-bar");
    rect.setAttribute("x", x);
    rect.setAttribute("y", y);
    rect.setAttribute("width", barWidth);
    rect.setAttribute("height", barHeight);
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", x + barWidth / 2);
    text.setAttribute("y", height - padding + 18);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("fill", "currentColor");
    text.textContent = label;
    const value = document.createElementNS("http://www.w3.org/2000/svg", "text");
    value.setAttribute("x", x + barWidth / 2);
    value.setAttribute("y", y - 8);
    value.setAttribute("text-anchor", "middle");
    value.setAttribute("fill", "currentColor");
    value.textContent = count;
    svg.append(rect, text, value);
  });
};

export const animateBars = async (container, frames, field) => {
  if (!container) return;
  for (const frame of frames) {
    container.innerHTML = "";
    const values = frame.map((record) => field === "timestamp" ? new Date(record.timestamp).getTime() : Number(record[field] ?? record.sessionDuration ?? 0));
    const max = Math.max(...values, 1);
    frame.forEach((record, index) => {
      const bar = document.createElement("div");
      bar.className = "bar";
      bar.dataset.value = String(field === "timestamp" ? index + 1 : Math.round(values[index]));
      bar.style.height = `${Math.max(12, (values[index] / max) * 100)}%`;
      container.appendChild(bar);
    });
    await new Promise((resolve) => { setTimeout(resolve, 180); });
  }
};
