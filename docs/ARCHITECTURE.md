# Architecture

## Status

Implemented in the browser app under `src/`. The current `main` branch retains the original Python/PySide6 desktop application alongside the static web app.

## Goals

- Recreate the core Moiré pattern workflow in a modern browser.
- Add an optional optical-film layer that models haze from transmitted-light scattering over the generated Moiré image.
- Produce a deployable static site with no required application server.
- Keep numerical calculations deterministic and independently testable.
- Support the repository project URL `https://hyangdan2.github.io/WTPilot0001/` and a local development server.
- Preserve user control over generated data through local persistence and explicit downloads.

## Proposed stack

- TypeScript for application logic and UI behavior.
- Vite for local development and static production builds.
- HTML, CSS, and Canvas 2D for the initial UI and image rendering.
- Canvas 2D for image rendering and spatial-domain convolution.
- Web Workers can be added if profiling shows that image generation or convolution blocks interaction at the supported image size.
- GitHub Actions to build and deploy the static output to GitHub Pages.

This choice keeps deployment simple while making the numerical core testable without binding it to a particular UI framework. Revisit it only if a concrete requirement justifies a different stack.

## Runtime boundaries

```text
User controls
    |
    v
Application state -----> Browser storage (saved parameters)
    |
    v
Pattern model -> Moiré image buffer -> Canvas renderer
                       |
                       +-> Optional optical-film haze model -> Hazy image buffer -> Canvas renderer
    |
    +-> Export service -> PNG / CSV / JSON downloads
```

### Modules

- **UI / controls**: frequency, angle, pattern type, reset, persistence, film controls, comparison, and PNG export.
- **Domain model**: parameter types, defaults, allowed ranges, pattern definitions, and validation.
- **Pattern generation**: pure functions that produce grayscale pixel data from parameters.
- **Optical-film haze**: transmittance, diffuse fraction, and a normalized spatial scattering kernel applied to the Moiré image.
- **Rendering**: Canvas drawing for the original and film-affected images, with a before/after comparison view.
- **Persistence**: versioned settings in browser storage, with invalid or stale data falling back safely to defaults.
- **Export**: user-triggered downloads for generated images and structured data.

## Data and behavior contracts

- Preserve the current initial parameter values where applicable: `freq1=10`, `angle1=0`, `freq2=11`, `angle2=5`, both pattern types `sin`, and `size=512`.
- Preserve currently supported pattern types: `sin`, `square`, `triangle`, `checker`, and `sawtooth`.
- The current UI exposes sliders for `freq1` and `angle1`; the parameter dialog exposes both patterns' frequency, angle, and type. The web UI should make all of these parameters directly accessible.
- Keep generated grayscale values in the inclusive range 0–255 and document pixel/channel ordering at the calculation/rendering boundary.
- Treat frequency as cycles per image. Replace the existing 1–10000 range with a useful, size-aware range; the proposed default-size control range is 1–128 cycles/image, subject to visual and regression checks. Preserve angle range -90–90 degrees unless usability review changes it.
- Apply optical-film haze after Moiré generation. Model transmitted light as a direct component plus a scattered component: `I_out = T * ((1-h) * I + h * (K * I))`, where `T` is total luminous transmittance, `h` is the diffuse/scattered fraction, and `K` is a normalized point-spread kernel.
- Use a Gaussian kernel only as an explicitly labeled illustrative approximation unless the film's measured angular-scattering data or PSF is supplied. A haze percentage alone does not define the spatial spread of scattered light.
- Do not present the illustrative haze control as an ASTM D1003 measurement. Standards-aligned values require suitable measurement geometry and optical data.
- Omit the chart from the first web release as agreed. The existing desktop code plots a vertical image slice despite the README describing intensity tracking.
- Browser storage is not a backup or cross-device sync mechanism. Offer export/import or downloadable JSON if users need portable configurations.

## Deployment architecture

- Build to a static output directory containing `index.html` and bundled assets.
- Configure Vite's `base` for the repository path, or derive it from the Pages build environment.
- Use a GitHub Actions workflow with least-privilege permissions to build, upload a Pages artifact, and deploy it.
- Verify the deployed URL and asset paths under `/WTPilot0001/`; root-only local testing is insufficient.
- Do not use client-side routes that require server rewrite rules unless a static-compatible fallback is provided. A single-page tool does not need route-based navigation initially.

## Risks and mitigations

| Risk | Mitigation |
|---|---|
| Film convolution or rendering blocks interaction | Measure at the target size; use a worker and transfer buffers if needed |
| Project-site path breaks assets | Configure and verify the Vite base path in CI and deployed preview |
| Browser storage is unavailable or corrupt | Catch storage errors, validate schema, and continue with defaults |
| Python and JavaScript numeric details differ | Use reference fixtures and tolerances for pattern output and film convolution |
| Existing chart description is ambiguous | Keep chart out of the first web release; revisit only if a concrete analysis need is approved |
| Client bundle becomes too large | Inspect production bundle and avoid shipping unused desktop-only functionality |
