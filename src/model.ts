export type PatternType = 'sin' | 'square' | 'triangle' | 'checker' | 'sawtooth';

export interface PatternParameters {
  freq1: number;
  angle1: number;
  freq2: number;
  angle2: number;
  patternType1: PatternType;
  patternType2: PatternType;
}

export interface FilmParameters {
  enabled: boolean;
  haze: number;
  spread: number;
  transmittance: number;
}

export interface ViewerState {
  pattern: PatternParameters;
  film: FilmParameters;
  comparePosition: number;
}

export const DEFAULT_STATE: ViewerState = {
  pattern: {
    freq1: 10,
    angle1: 0,
    freq2: 11,
    angle2: 5,
    patternType1: 'sin',
    patternType2: 'sin',
  },
  film: {
    enabled: true,
    haze: 20,
    spread: 4,
    transmittance: 100,
  },
  comparePosition: 50,
};

export const IMAGE_SIZE = 512;
const TAU = Math.PI * 2;

function positiveMod(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
}

function patternValue(type: PatternType, frequency: number, xr: number, yr: number, size: number): number {
  if (type === 'checker') {
    const checks = positiveMod(
      Math.floor((frequency * xr) / size) + Math.floor((frequency * yr) / size),
      2,
    );
    return checks * 2 - 1;
  }

  const wave = (TAU * frequency * xr) / size;
  switch (type) {
    case 'sin':
      return Math.sin(wave);
    case 'square':
      return Math.sign(Math.sin(wave));
    case 'triangle': {
      const cycle = positiveMod(wave / TAU, 1);
      return 2 * Math.abs(2 * cycle - 1) - 1;
    }
    case 'sawtooth':
      return 2 * positiveMod(wave / TAU, 1) - 1;
  }
}

export function generateMoire(parameters: PatternParameters, size = IMAGE_SIZE): Uint8Array {
  const image = new Uint8Array(size * size);
  const angle1 = (parameters.angle1 * Math.PI) / 180;
  const angle2 = (parameters.angle2 * Math.PI) / 180;
  const cosine1 = Math.cos(angle1);
  const sine1 = Math.sin(angle1);
  const cosine2 = Math.cos(angle2);
  const sine2 = Math.sin(angle2);

  for (let y = 0; y < size; y += 1) {
    const row = y * size;
    for (let x = 0; x < size; x += 1) {
      const x1 = x * cosine1 + y * sine1;
      const y1 = -x * sine1 + y * cosine1;
      const x2 = x * cosine2 + y * sine2;
      const y2 = -x * sine2 + y * cosine2;
      const first = patternValue(parameters.patternType1, parameters.freq1, x1, y1, size);
      const second = patternValue(parameters.patternType2, parameters.freq2, x2, y2, size);
      const value = Math.trunc((((first + second) / 2 + 1) / 2) * 255);
      image[row + x] = Math.max(0, Math.min(255, value));
    }
  }

  return image;
}

function gaussianKernel(sigma: number): Float32Array {
  if (sigma <= 0) return new Float32Array([1]);
  const radius = Math.ceil(sigma * 3);
  const kernel = new Float32Array(radius * 2 + 1);
  let sum = 0;
  for (let index = -radius; index <= radius; index += 1) {
    const value = Math.exp(-(index * index) / (2 * sigma * sigma));
    kernel[index + radius] = value;
    sum += value;
  }
  for (let index = 0; index < kernel.length; index += 1) kernel[index] /= sum;
  return kernel;
}

export function applyOpticalFilm(image: Uint8Array, size: number, parameters: FilmParameters): Uint8Array {
  if (!parameters.enabled) return image.slice();

  const haze = Math.max(0, Math.min(1, parameters.haze / 100));
  const transmittance = Math.max(0, Math.min(1, parameters.transmittance / 100));
  const kernel = gaussianKernel(Math.max(0, parameters.spread));
  const radius = (kernel.length - 1) / 2;
  const horizontal = new Float32Array(image.length);
  const scattered = new Float32Array(image.length);

  for (let y = 0; y < size; y += 1) {
    const row = y * size;
    for (let x = 0; x < size; x += 1) {
      let sum = 0;
      for (let offset = -radius; offset <= radius; offset += 1) {
        const sampleX = Math.max(0, Math.min(size - 1, x + offset));
        sum += image[row + sampleX] * kernel[offset + radius];
      }
      horizontal[row + x] = sum;
    }
  }

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let sum = 0;
      for (let offset = -radius; offset <= radius; offset += 1) {
        const sampleY = Math.max(0, Math.min(size - 1, y + offset));
        sum += horizontal[sampleY * size + x] * kernel[offset + radius];
      }
      scattered[y * size + x] = sum;
    }
  }

  const output = new Uint8Array(image.length);
  for (let index = 0; index < image.length; index += 1) {
    const mixed = image[index] * (1 - haze) + scattered[index] * haze;
    output[index] = Math.max(0, Math.min(255, Math.round(mixed * transmittance)));
  }
  return output;
}

export function toImageData(grayscale: Uint8Array, size = IMAGE_SIZE): ImageData {
  const rgba = new Uint8ClampedArray(size * size * 4);
  for (let source = 0, target = 0; source < grayscale.length; source += 1, target += 4) {
    const value = grayscale[source];
    rgba[target] = value;
    rgba[target + 1] = value;
    rgba[target + 2] = value;
    rgba[target + 3] = 255;
  }
  return new ImageData(rgba, size, size);
}
