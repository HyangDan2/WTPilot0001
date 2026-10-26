# Migration Plan

## Objective

Convert the Moiré Pattern Viewer into a browser-based static application deployable at `https://hyangdan2.github.io/WTPilot0001/`, while retaining the Python desktop implementation during the conversion.

## Feature mapping

| Desktop behavior | Web target | Notes |
|---|---|---|
| Two-pattern Moiré generation | Browser-generated grayscale image | Port `sources/utils.py`; preserve supported waveform definitions |
| Frequency and angle adjustment | Web controls for both patterns | The current desktop sliders expose only pattern 1; the parameter dialog exposes both |
| FFT heatmap | Excluded from the initial web UI | FFT is not needed for the intended Moiré simulation workflow |
| Optical-film haze | Optional post-process over the Moiré image | Separate total transmittance, scattered-light fraction, and scattering spread; label approximations clearly |
| Intensity chart | Excluded from the first web release | The desktop implementation plots an image column, although the README says intensity tracking |
| Load/save parameters | Versioned browser storage | Settings remain in the current browser profile; JSON import/export is deferred |
| Save All | Download the rendered PNG | Multi-file experiment folders cannot be written by a static browser site |
| Qt menus and dialogs | Responsive web controls and accessible dialogs | Preserve capabilities, not desktop-specific interaction patterns |

## TODO list

### Phase 0: Product and technical baseline

- [x] Exclude the chart from the first web release.
- [x] Defer JSON import/export; persist settings in browser storage and export PNG only.
- [x] Target current Chrome, Firefox, and Safari; support phone layouts from 320px wide.
- [ ] Record baseline screenshots and reference output images from the Python implementation.
- [x] Adopt this harness guide, architecture, migration, and QA plan as the initial working baseline.

### Phase 1: Web project foundation

- [x] Add the TypeScript/Vite application and lockfile while retaining the Python app.
- [x] Add documented development, TypeScript-check, production-build, and preview scripts.
- [x] Configure the GitHub Pages project base path.
- [x] Add an Actions workflow that builds and deploys the static artifact.
- [x] Add a minimal page shell with accessible layout and error/status messaging.

### Phase 2: Numerical core

- [x] Define typed parameter defaults, ranges, and validation.
- [x] Port the five pattern waveforms from `sources/utils.py` into pure TypeScript functions.
- [ ] Add deterministic fixtures comparing browser pattern calculations with Python reference outputs.
- [x] Implement an optional spatial-domain optical-film scattering model over the generated Moiré image.
- [x] Keep total transmittance, diffuse fraction, and scattering-kernel spread as distinct parameters.
- [ ] Compare the no-film output and film-affected output at 512×512; decide whether a Web Worker is needed based on measured responsiveness.

### Phase 3: User-facing features

- [x] Build controls for both frequencies, both angles, and both pattern types.
- [x] Render the generated Moiré image as the primary preview.
- [x] Add an Optical Film stage with adjustable haze/scattering parameters and a before/after comparison.
- [x] Exclude the chart from the initial web UI.
- [x] Persist and restore settings safely in browser storage.
- [x] Export the rendered PNG; defer analysis data and JSON export.
- [x] Add reset-to-default behavior and user-readable validation feedback.

### Phase 4: Release readiness

- [ ] Complete manual cross-browser and deployed-site QA in `docs/QA_PLAN.md`.
- [x] Verify local production build and artifact paths under `/WTPilot0001/`.
- [ ] Verify deployed behavior on the target browsers and mobile viewport.
- [x] Update README with web usage, deployment, export, and browser-storage behavior.
- [x] Review the feature mapping and mark deferred chart, JSON export, and server-side logs.

## Release gates

1. **Foundation gate**: build succeeds locally and Pages base-path configuration is represented in CI.
2. **Numerical gate**: pattern and optical-film outputs are checked against documented expected behavior.
3. **Feature gate**: each in-scope desktop capability has a tested web equivalent or a documented disposition.
4. **Deployment gate**: the deployed Pages URL loads directly, assets resolve, and core interactions work after refresh.

## Out of scope for the first release

- Python execution or a Python backend hosted by GitHub Pages.
- Remote accounts, cloud synchronization, or server-side experiment logs.
- The planned ML classifier, which is not implemented in the current repository.
- Removal of the desktop application or conversion of its packaging workflow.
