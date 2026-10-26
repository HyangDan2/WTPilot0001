# ADR-001: Define the Chart's Measurement Before Web Conversion

- **Status:** Deferred from the first web release
- **Date:** 2026-10-25

## Context

The README describes “Moiré intensity tracking and chart.” However, `sources/moire_viewer.py` fills its chart series with grayscale values from `self.image[:, 0]`, a vertical image profile. The repository also defines `calculate_moire_intensity` and `quantize_intensity` in `sources/utils.py`, but the current viewer does not use them to populate the chart. A profile and a scalar intensity history communicate different measurements.

## Options

1. **Image profile:** show grayscale value by row for a selected image column. This matches the current viewer's plotted data, but should not be labeled as intensity history.
2. **Scalar intensity:** compute the defined FFT-based intensity after each parameter update and show a time or update history. This matches the README more closely, but introduces a history model and a decision about reset/persistence.
3. **Both views:** provide a profile and scalar intensity history as separately labeled analysis views. This preserves both interpretations and adds UI scope.

## Decision

The chart is excluded from the first web release. The initial UI focuses on pattern generation and the optical-film haze comparison. Do not describe an image profile as intensity tracking. Reopen this decision only if a specific analysis view is requested.

## Consequences

- The chart does not block the first web release.
- If reintroduced, define the measured quantity and export behavior before implementation.
