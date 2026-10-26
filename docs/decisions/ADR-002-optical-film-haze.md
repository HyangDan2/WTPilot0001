# ADR-002: Model Haze from an Optical Film

- **Status:** Accepted
- **Date:** 2026-10-26

## Context

The intended second simulation stage represents an optical film placed over the generated Moiré pattern. It is not atmospheric haze. The film scatters some transmitted light, softening spatial detail and reducing contrast. The existing app has no measured optical-film data, scattering distribution, or point-spread function.

## Proposed model

Apply an optional spatial-domain scattering operation to the generated Moiré image:

```text
I_out = T * ((1 - h) * I + h * (K * I))
```

Where:

- `I` is the generated Moiré image.
- `T` is total luminous transmittance.
- `h` is the fraction of transmitted light assigned to the diffuse/scattered component.
- `K` is a normalized scattering point-spread kernel.
- `*` is spatial convolution.

Use a Gaussian `K` only as an illustrative first approximation. Keep its spread independent from `h`: haze level and angular spread describe different properties. If measured film PSF or angular-scattering data becomes available, allow the kernel to be derived from that data instead.

## UI proposal

- Add an **Optical Film** stage after the base Moiré preview.
- Provide controls for haze/scattered fraction, total transmittance, and scattering spread.
- Show the original and film-affected image in a synchronized before/after comparison.
- Label the Gaussian model as illustrative and do not call its slider an ASTM D1003 test result.

## Consequences

- This model uses spatial convolution and does not require an FFT.
- The parameters are illustrative until supported by measured film properties and measurement geometry.
- Automated checks must verify that zero haze reproduces the original image, transmittance behaves as specified, and the normalized kernel preserves energy before transmittance is applied.
- The first web release labels the effect as an illustrative approximation, not a measured material property.
