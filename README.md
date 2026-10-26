# Moiré Pattern Viewer

A browser-based Moiré pattern generator with an illustrative optical-film haze preview. The original PySide6 desktop application remains available in the Python source files.

## Web app

The static web app uses TypeScript, Vite, and Canvas 2D. It generates two overlaid patterns, then optionally applies a Gaussian-scattering approximation for an optical film. The haze controls are for visualization and are not ASTM D1003 measurements.

### Run locally

```sh
npm ci
npm run dev
```

### Build and preview

```sh
npm run build
npm run preview
```

The production build is written to `dist/`. Vite is configured for the GitHub Pages project path `/WTPilot0001/`.

## Controls

- Pattern A and B each support sine, square, triangle, checker, and sawtooth waveforms.
- Frequency is measured in cycles per image and ranges from 1 to 128 in the web UI.
- Angle ranges from -90° to 90°.
- The Optical Film stage controls diffuse-scatter fraction, scattering spread, and total light transmittance independently.
- Settings are stored in the current browser profile. **Save PNG** downloads the current rendered output.

## Deployment

`.github/workflows/deploy-pages.yml` builds and deploys the site from `main` through GitHub Pages. Enable **Settings → Pages → Build and deployment → Source: GitHub Actions** for the repository.

## Documentation

See [docs/README.md](docs/README.md) for the harness guide, architecture, migration plan, QA plan, and decision records.

## Desktop app

The original PySide6 app is launched with `python main.py` after installing `requirements.txt` in a suitable Python environment. Its desktop-specific save and chart behavior is independent of the static web app.
