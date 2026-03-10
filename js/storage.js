const STORAGE_KEY = "acta-corporis-records";
const THEME_KEY = "acta-corporis-theme";
const SESSION_LOG_KEY = "acta-corporis-session-log";

const scientificSeed = 6.022e2;
const baselineHex = 0xff;

const seedRecords = [
  { sessionID: "SES-A101", athleteID: "ATH-001", sensorType: "Wearable IMU", sensorPlacement: "Left tibia", timestamp: "2026-03-08T06:45", signalValue: 3.6, exerciseType: "Acceleration Sprint", heartRate: 156, powerOutput: 812, sessionDuration: 38, metadataTags: ["field", "preseason", "neuromuscular"], calibrationCode: scientificSeed + baselineHex },
  { sessionID: "SES-A102", athleteID: "ATH-002", sensorType: "Heart Rate Monitor", sensorPlacement: "Chest strap", timestamp: "2026-03-08T07:10", signalValue: 172, exerciseType: "Tempo Run", heartRate: 172, powerOutput: 352, sessionDuration: 54, metadataTags: ["outdoor", "aerobic", "load-monitoring"], calibrationCode: scientificSeed + baselineHex + 4 },
  { sessionID: "SES-A103", athleteID: "ATH-001", sensorType: "ECG", sensorPlacement: "Thoracic leads", timestamp: "2026-03-08T08:00", signalValue: 1.18, exerciseType: "Recovery Cycle", heartRate: 128, powerOutput: 214, sessionDuration: 42, metadataTags: ["indoor", "recovery", "cardiac"], calibrationCode: scientificSeed + baselineHex + 8 },
  { sessionID: "SES-A104", athleteID: "ATH-003", sensorType: "Power Meter", sensorPlacement: "Crank arm", timestamp: "2026-03-08T09:15", signalValue: 640, exerciseType: "Threshold Ride", heartRate: 164, powerOutput: 640, sessionDuration: 71, metadataTags: ["cycling", "threshold", "lab"], calibrationCode: scientificSeed + baselineHex + 16 },
  { sessionID: "SES-A105", athleteID: "ATH-004", sensorType: "Force Plate", sensorPlacement: "Ground contact", timestamp: "2026-03-08T10:05", signalValue: 1940, exerciseType: "Countermovement Jump", heartRate: 118, powerOutput: 920, sessionDuration: 18, metadataTags: ["jump", "power", "testing"], calibrationCode: scientificSeed + baselineHex + 32 }
];

const safeParse = (value, fallback) => {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    console.error("Storage parse error", error);
    return fallback;
  }
};

export const normalizeRecord = (record) => ({
  sessionID: record.sessionID.trim(),
  athleteID: record.athleteID.trim(),
  sensorType: record.sensorType.trim(),
  sensorPlacement: record.sensorPlacement.trim(),
  timestamp: record.timestamp,
  signalValue: Number(record.signalValue),
  exerciseType: record.exerciseType.trim(),
  heartRate: Number(record.heartRate),
  powerOutput: Number(record.powerOutput),
  sessionDuration: Number(record.sessionDuration ?? 0),
  metadataTags: Array.isArray(record.metadataTags) ? record.metadataTags.map((tag) => String(tag).trim()).filter(Boolean) : String(record.metadataTags).split(",").map((tag) => tag.trim()).filter(Boolean)
});

export const loadRecords = () => {
  const stored = safeParse(localStorage.getItem(STORAGE_KEY), null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored.map(normalizeRecord);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seedRecords.map(normalizeRecord)));
  return seedRecords.map(normalizeRecord);
};

export const saveRecords = (records) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records.map(normalizeRecord)));
  sessionStorage.setItem(SESSION_LOG_KEY, JSON.stringify({ updatedAt: new Date().toISOString(), recordCount: records.length }));
};

export const loadTheme = () => localStorage.getItem(THEME_KEY) || "light";
export const saveTheme = (theme) => { localStorage.setItem(THEME_KEY, theme); };
export const getSessionLog = () => safeParse(sessionStorage.getItem(SESSION_LOG_KEY), { updatedAt: null, recordCount: loadRecords().length });
