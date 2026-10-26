# QA Plan

## Purpose

Verify numerical correctness, usable browser behavior, safe local persistence, exports, and GitHub Pages deployment for the static web application.

## Test layers

### 1. Unit tests

- Validate defaults, supported pattern types, and parameter boundaries.
- Test each waveform (`sin`, `square`, `triangle`, `checker`, `sawtooth`) against small deterministic fixtures.
- Verify output dimensions and grayscale values in the inclusive range 0–255.
- Verify angle and frequency changes affect the output as expected, including representative equal-pattern and differing-pattern cases.
- Test the optical-film model's zero-haze identity behavior, transmittance scaling, normalized-kernel energy preservation, and boundary handling.
- Test persistence schema validation, version mismatch, malformed JSON, and storage exceptions.
- Test export data names, MIME types, and serialized contents where practical.

### 2. Numerical regression tests

Use Python outputs generated from the current implementation as reference fixtures. Record the exact input parameters and runtime/library versions with each fixture.

- Compare the grayscale pattern output pixel-for-pixel when arithmetic and rounding are equivalent; otherwise document and enforce an agreed maximum pixel error.
- Include fixtures for all five waveform types, non-zero angles, mixed waveform pairs, representative frequencies, and optical-film settings.
- Keep fixture creation reproducible with a small script or documented command.

### 3. Component and browser tests

- Confirm all six editable pattern parameters can be changed and appear in the active state.
- Confirm changing pattern parameters refreshes the Moiré preview.
- Confirm enabling/disabling the optical film, and changing its settings, updates the film-affected preview while retaining a clear original comparison.
- Confirm reset, save, restore, and error feedback behavior.
- Confirm downloads are created for supported export formats and contain the displayed result.
- Check keyboard operation, labels, focus visibility, and usable contrast.

### 4. Manual cross-browser QA

Minimum target: current stable Chrome, Firefox, and Safari on desktop; one narrow/mobile viewport per browser family where available.

- Load the app directly from its GitHub Pages URL.
- Change each parameter and verify the rendered outputs update.
- Refresh and verify saved settings restore; clear storage and verify defaults return.
- Download output files and open them to confirm they are valid.
- Check console and network panels for missing assets, uncaught errors, and failed requests.
- Verify responsive layout and controls at narrow widths.
- Check that unusual but valid frequency/angle combinations remain responsive and produce a visible result or clear explanation.

### 5. Deployment QA

- Run lint, typecheck, unit tests, and production build in CI.
- Confirm the Pages artifact contains `index.html` at its root.
- Confirm script, style, and worker URLs include the project base path where required.
- Verify direct navigation and refresh at the project URL; do not use only a root-path local preview as evidence.
- Verify a deployment from the intended default branch and inspect the Actions result.

## Acceptance criteria

- All unit and regression tests pass.
- Numerical tolerances and fixture provenance are documented.
- No uncaught browser errors occur during the core workflow.
- Pattern generation, optical-film effect, persistence, and export behavior pass their applicable checks.
- The app works from the GitHub Pages project path without missing assets.
- Any browser-specific difference or deferred feature is documented before release.

## Performance checks

Measure initial render and parameter-update latency at the default 512×512 size on a representative desktop and a mid-range mobile device. Record results in the release checklist. If calculations visibly block controls, move calculation work to a Web Worker and repeat the measurements. Establish a numerical performance target after a baseline measurement rather than selecting an unsupported threshold in advance.

## Current repository status

The static web app and GitHub Pages workflow are implemented. There is no automated test suite yet; use the browser and deployment checklist above for manual QA. Do not report checks as passing unless they have actually been run.
