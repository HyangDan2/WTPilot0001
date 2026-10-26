# Harness Guide

## Purpose

This guide defines the working contract for converting the Moiré Pattern Viewer from a PySide6 desktop application into a browser application that can be deployed as a static site on GitHub Pages at `hyangdan2/WTPilot0001`.

## Read first

Before making implementation changes, read:

1. `docs/HARNESS_GUIDE.md`
2. `docs/ARCHITECTURE.md`
3. `docs/MIGRATION_PLAN.md`
4. `docs/QA_PLAN.md`
5. The relevant decision records in `docs/decisions/`

If implementation conflicts with a documented decision, update or supersede the decision record in the same change. Do not silently change product behavior.

## Project constraints

- The deployed application must run entirely in the user's browser. GitHub Pages serves static files and does not run the Python application or a Python API.
- Do not add a runtime server dependency, account requirement, telemetry, or external data service without a documented product need.
- Keep the numerical model traceable to `sources/utils.py`; document intentional differences.
- Keep the GitHub Pages project-site base path configurable and verify deployment under `/WTPilot0001/`.
- Browser persistence is local to the browser profile. User-generated files must be offered as downloads; the site cannot write to the repository or an arbitrary local folder.
- Keep generated assets and dependencies reasonably small. Move expensive calculations off the main thread if profiling shows that interaction becomes unresponsive.

## Working agreement

- Make focused changes that preserve the current desktop source until web feature parity is understood. Do not delete the Python application as part of the initial web implementation.
- Prefer explicit types and small modules with one responsibility.
- Keep mathematical operations separate from DOM and canvas rendering so they can be tested without a browser UI.
- Validate user input at the UI boundary and validate assumptions at calculation boundaries.
- Handle unsupported inputs with a clear user-facing message; do not leave a partially updated view.
- Do not store user data remotely. Do not put secrets in client-side code.
- Update documentation when commands, architecture, user-visible behavior, or deployment configuration change.

## Local development and checks

Install Node.js 22 and npm, then use the following commands:

```sh
npm install
npm run dev
npm run build
npm run preview
```

`npm run build` includes a TypeScript check before Vite emits the static site. Do not report a command as passing unless it exists and was run. No automated test suite is configured yet; use `docs/QA_PLAN.md` for the manual verification checklist.

## Change completion checklist

- The change maps to a TODO item in `docs/MIGRATION_PLAN.md`.
- Relevant behavior and edge cases are covered by the manual QA checklist; add automated checks when explicitly scoped.
- `npm run build` passes.
- The built site uses relative or base-aware asset URLs and works under the repository project path.
- User-facing behavior and documentation match the implementation.
- The summary names changed files, checks actually run, and any unresolved limitations.
