// Persistent progress & high-score storage for Atelier V

const KEY = 'atelier_iv_progress_v1';

const DEFAULT_DATA = {
  vice: { cleared: 0, total: 5 },
  echo: { cleared: 0, total: 10 },
  synth: { bestScore: 0, bestWave: 0 },
  gravity: { cleared: 0, total: 10 },
  lumen: { cleared: 0, total: 10 },
};

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return cloneDefaults();
    const parsed = JSON.parse(raw);
    return {
      vice: { cleared: parsed.vice?.cleared || 0, total: 5 },
      echo: { cleared: parsed.echo?.cleared || 0, total: 10 },
      synth: { ...DEFAULT_DATA.synth, ...(parsed.synth || {}) },
      gravity: { cleared: parsed.gravity?.cleared || 0, total: 10 },
      lumen: { cleared: parsed.lumen?.cleared || 0, total: 10 },
    };
  } catch {
    return cloneDefaults();
  }
}

export function saveProgress(updater) {
  const data = loadProgress();
  updater(data);
  data.vice.total = 5;
  data.echo.total = 10;
  data.gravity.total = 10;
  data.lumen.total = 10;
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Ignore quota or privacy errors
  }
  return data;
}
