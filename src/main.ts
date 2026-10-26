import './style.css';
import { applyOpticalFilm, DEFAULT_STATE, generateMoire, IMAGE_SIZE, toImageData, type FilmParameters, type PatternParameters, type PatternType, type ViewerState } from './model';

const STORAGE_KEY = 'moire-film-viewer:v1';
const canvas = document.querySelector<HTMLCanvasElement>('#previewCanvas');
const context = canvas?.getContext('2d', { alpha: false });
const statusMessage = document.querySelector<HTMLElement>('#statusMessage');
const filmToggle = document.querySelector<HTMLInputElement>('#filmEnabled');
const filmControls = document.querySelector<HTMLElement>('#filmControls');
const comparePosition = document.querySelector<HTMLInputElement>('#comparePosition');
const saveButton = document.querySelector<HTMLButtonElement>('#saveButton');
const resetButton = document.querySelector<HTMLButtonElement>('#resetButton');

if (!canvas || !context || !statusMessage || !filmToggle || !filmControls || !comparePosition || !saveButton || !resetButton) {
  throw new Error('The simulator could not initialize because a required page element is missing.');
}
const status = statusMessage;
const filmSwitch = filmToggle;
const filmSettings = filmControls;

let state = loadState();
let baseImage = new Uint8Array(IMAGE_SIZE * IMAGE_SIZE);
let filmImage = new Uint8Array(IMAGE_SIZE * IMAGE_SIZE);
let basePixels = toImageData(baseImage);
let filmPixels = toImageData(filmImage);
let renderPending = false;

function isPatternType(value: unknown): value is PatternType {
  return value === 'sin' || value === 'square' || value === 'triangle' || value === 'checker' || value === 'sawtooth';
}

function boundedNumber(value: unknown, fallback: number, minimum: number, maximum: number): number {
  const number = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
}

function loadState(): ViewerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const value = JSON.parse(raw) as Partial<ViewerState>;
    const pattern: Partial<PatternParameters> = value.pattern ?? {};
    const film: Partial<FilmParameters> = value.film ?? {};
    return {
      pattern: {
        freq1: boundedNumber(pattern.freq1, DEFAULT_STATE.pattern.freq1, 1, 128),
        angle1: boundedNumber(pattern.angle1, DEFAULT_STATE.pattern.angle1, -90, 90),
        freq2: boundedNumber(pattern.freq2, DEFAULT_STATE.pattern.freq2, 1, 128),
        angle2: boundedNumber(pattern.angle2, DEFAULT_STATE.pattern.angle2, -90, 90),
        patternType1: isPatternType(pattern.patternType1) ? pattern.patternType1 : DEFAULT_STATE.pattern.patternType1,
        patternType2: isPatternType(pattern.patternType2) ? pattern.patternType2 : DEFAULT_STATE.pattern.patternType2,
      },
      film: {
        enabled: typeof film.enabled === 'boolean' ? film.enabled : DEFAULT_STATE.film.enabled,
        haze: boundedNumber(film.haze, DEFAULT_STATE.film.haze, 0, 100),
        spread: boundedNumber(film.spread, DEFAULT_STATE.film.spread, 0, 12),
        transmittance: boundedNumber(film.transmittance, DEFAULT_STATE.film.transmittance, 50, 100),
      },
      comparePosition: boundedNumber(value.comparePosition, DEFAULT_STATE.comparePosition, 0, 100),
    };
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    status.textContent = 'Settings could not be saved in this browser.';
  }
}

function setValue(selector: string, value: string | number): void {
  const input = document.querySelector<HTMLInputElement | HTMLSelectElement>(selector);
  if (input) input.value = String(value);
}

function syncControls(): void {
  setValue('#frequency1', state.pattern.freq1);
  setValue('#angle1', state.pattern.angle1);
  setValue('#frequency2', state.pattern.freq2);
  setValue('#angle2', state.pattern.angle2);
  setValue('#patternAType', state.pattern.patternType1);
  setValue('#patternBType', state.pattern.patternType2);
  setValue('#hazeLevel', state.film.haze);
  setValue('#scatterSpread', state.film.spread);
  setValue('#transmittance', state.film.transmittance);
  setValue('#comparePosition', state.comparePosition);
  filmSwitch.checked = state.film.enabled;
  filmSettings.toggleAttribute('inert', !state.film.enabled);
  filmSettings.setAttribute('aria-disabled', String(!state.film.enabled));
  updateReadouts();
}

function updateReadouts(): void {
  document.querySelector('#frequency1Value')!.textContent = String(state.pattern.freq1);
  document.querySelector('#frequency2Value')!.textContent = String(state.pattern.freq2);
  document.querySelector('#angle1Value')!.textContent = `${state.pattern.angle1}°`;
  document.querySelector('#angle2Value')!.textContent = `${state.pattern.angle2}°`;
  document.querySelector('#hazeValue')!.textContent = `${state.film.haze}%`;
  document.querySelector('#spreadValue')!.textContent = `${state.film.spread} px`;
  document.querySelector('#transmittanceValue')!.textContent = `${state.film.transmittance}%`;
}

function render(): void {
  renderPending = false;
  baseImage = generateMoire(state.pattern);
  filmImage = applyOpticalFilm(baseImage, IMAGE_SIZE, state.film);
  basePixels = toImageData(baseImage);
  filmPixels = toImageData(filmImage);
  drawComparison();
}

function queueRender(): void {
  if (renderPending) return;
  renderPending = true;
  requestAnimationFrame(render);
}

function drawComparison(): void {
  if (!context) return;
  const split = Math.round((state.comparePosition / 100) * IMAGE_SIZE);
  context.putImageData(basePixels, 0, 0);
  if (state.film.enabled && split > 0) {
    context.putImageData(filmPixels, 0, 0, 0, 0, split, IMAGE_SIZE);
  }
  if (split > 0 && split < IMAGE_SIZE) {
    context.save();
    context.strokeStyle = '#fff';
    context.lineWidth = 2;
    context.shadowColor = 'rgba(24, 49, 46, 0.32)';
    context.shadowBlur = 3;
    context.beginPath();
    context.moveTo(split, 0);
    context.lineTo(split, IMAGE_SIZE);
    context.stroke();
    context.restore();
  }
}

function updatePatternParameter(key: keyof ViewerState['pattern'], value: string): void {
  if (key === 'patternType1' || key === 'patternType2') {
    if (!isPatternType(value)) return;
    if (key === 'patternType1') state.pattern.patternType1 = value;
    else state.pattern.patternType2 = value;
  } else if (key === 'freq1') {
    state.pattern.freq1 = boundedNumber(value, state.pattern.freq1, 1, 128);
  } else if (key === 'freq2') {
    state.pattern.freq2 = boundedNumber(value, state.pattern.freq2, 1, 128);
  } else if (key === 'angle1') {
    state.pattern.angle1 = boundedNumber(value, state.pattern.angle1, -90, 90);
  } else {
    state.pattern.angle2 = boundedNumber(value, state.pattern.angle2, -90, 90);
  }
  updateReadouts();
  saveState();
  queueRender();
}

document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-param]').forEach((control) => {
  control.addEventListener('input', () => {
    updatePatternParameter(control.dataset.param as keyof ViewerState['pattern'], control.value);
  });
  control.addEventListener('change', () => {
    updatePatternParameter(control.dataset.param as keyof ViewerState['pattern'], control.value);
  });
});

filmSwitch.addEventListener('change', () => {
  state.film.enabled = filmSwitch.checked;
  syncControls();
  saveState();
  queueRender();
});

const filmFields: Array<[string, keyof FilmParameters]> = [
  ['#hazeLevel', 'haze'],
  ['#scatterSpread', 'spread'],
  ['#transmittance', 'transmittance'],
];

filmFields.forEach(([selector, key]) => {
  const control = document.querySelector<HTMLInputElement>(selector);
  control?.addEventListener('input', () => {
    const limits: Record<keyof FilmParameters, [number, number]> = {
      enabled: [0, 1],
      haze: [0, 100],
      spread: [0, 12],
      transmittance: [50, 100],
    };
    state.film[key] = boundedNumber(control.value, state.film[key] as number, ...limits[key]) as never;
    updateReadouts();
    saveState();
    queueRender();
  });
});

comparePosition.addEventListener('input', () => {
  state.comparePosition = boundedNumber(comparePosition.value, 50, 0, 100);
  saveState();
  drawComparison();
});

resetButton.addEventListener('click', () => {
  state = structuredClone(DEFAULT_STATE);
  syncControls();
  saveState();
  status.textContent = 'Default settings restored.';
  queueRender();
});

saveButton.addEventListener('click', () => {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = IMAGE_SIZE;
  exportCanvas.height = IMAGE_SIZE;
  const exportContext = exportCanvas.getContext('2d');
  if (!exportContext) {
    status.textContent = 'The image could not be exported.';
    return;
  }
  exportContext.putImageData(toImageData(state.film.enabled ? filmImage : baseImage), 0, 0);
  exportCanvas.toBlob((blob) => {
    if (!blob) {
      status.textContent = 'The image could not be exported.';
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'moire-pattern.png';
    link.click();
    URL.revokeObjectURL(url);
    status.textContent = 'PNG downloaded.';
  }, 'image/png');
});

syncControls();
render();
