export const SAMPLE_TITLE = "Fourier Transforms & Signal Analysis";

export const SAMPLE_MARKDOWN = `# Fundamentals of the Fourier Transform

The **Fourier Transform** decomposes any time-domain signal $f(t)$ into its constituent frequencies, bridging the *time domain* and the *frequency domain*. It is one of the foundational tools in physics, signal processing, and applied mathematics.

> **Key Intuition:** Every complex waveform can be expressed as a weighted sum (or integral) of pure complex exponentials $e^{i\\omega t} = \\cos(\\omega t) + i\\sin(\\omega t)$.

## 1. Continuous Fourier Transform

For an absolutely integrable function $f \\in L^1(\\mathbb{R})$, the forward transform and its inverse are defined as:

$$
\\hat{f}(\\omega) = \\mathcal{F}\\{f\\}(\\omega) = \\int_{-\\infty}^{\\infty} f(t)\\, e^{-i\\omega t}\\, dt
$$

$$
f(t) = \\mathcal{F}^{-1}\\{\\hat{f}\\}(t) = \\frac{1}{2\\pi} \\int_{-\\infty}^{\\infty} \\hat{f}(\\omega)\\, e^{i\\omega t}\\, d\\omega
$$

### Core Properties to Remember

1. **Linearity**
   - Scaling and adding signals in time produces the exact same linear combination in frequency.
   - Formally: $\\mathcal{F}\\{a f(t) + b g(t)\\} = a\\hat{f}(\\omega) + b\\hat{g}(\\omega)$.
2. **Time–Frequency Duality**
   - Compressing a pulse in time *widens* its spectrum in frequency (the uncertainty principle).
   - A Dirac delta $\\delta(t)$ maps to a flat constant spectrum $1$.
3. **Convolution Theorem**
   - Convolution in the time domain becomes pointwise multiplication in the frequency domain:
     $$(f * g)(t) \\xrightarrow{\\mathcal{F}} \\hat{f}(\\omega)\\cdot \\hat{g}(\\omega)$$

---

## 2. Common Transform Pairs

| Time-Domain Signal $f(t)$ | Fourier Transform $\\hat{f}(\\omega)$ | Physical Interpretation |
| :--- | :--- | :--- |
| $\\delta(t)$ (Impulse) | $1$ | Equal energy across all frequencies |
| $e^{-a|t|},\\; a > 0$ | $\\dfrac{2a}{a^2 + \\omega^2}$ | Lorentzian spectral line |
| $e^{-at^2},\\; a > 0$ | $\\sqrt{\\dfrac{\\pi}{a}}\\, e^{-\\omega^2 / (4a)}$ | Gaussian maps to a Gaussian |
| $\\operatorname{rect}(t / T)$ | $T\\,\\operatorname{sinc}\\!\\left(\\dfrac{\\omega T}{2\\pi}\\right)$ | Finite window creates side lobes |

## 3. Discrete Fourier Transform (DFT)

In computational work, signals are sampled at $N$ discrete points $x_0, x_1, \\dots, x_{N-1}$. The DFT evaluates $N$ frequency bins in $O(N \\log N)$ time using the **Fast Fourier Transform (FFT)**:

$$
X_k = \\sum_{n=0}^{N-1} x_n \\, e^{-i 2\\pi k n / N}, \\qquad k = 0, 1, \\dots, N-1
$$

\`\`\`python
import numpy as np

def power_spectrum(signal: np.ndarray, sample_rate: float):
    """Compute single-sided amplitude spectrum via FFT."""
    n = len(signal)
    freqs = np.fft.rfftfreq(n, d=1.0 / sample_rate)
    spectrum = np.abs(np.fft.rfft(signal)) / n
    return freqs, spectrum
\`\`\`

> **Exam Tip:** Remember **Parseval's Theorem** — total signal energy is conserved across domains:
> $$\\int_{-\\infty}^{\\infty} |f(t)|^2\\, dt = \\frac{1}{2\\pi} \\int_{-\\infty}^{\\infty} |\\hat{f}(\\omega)|^2\\, d\\omega$$

## 4. Quick Review Checklist

- Verify **Nyquist criterion**: sample rate $f_s > 2 f_{\\max}$ to avoid aliasing.
- Apply a **Hann or Hamming window** before taking an FFT of a finite segment to reduce spectral leakage.
- Use \`np.fft.fftshift\` when plotting centered double-sided spectra.
- Reference: [MIT OpenCourseWare — Signals and Systems](https://ocw.mit.edu)
`;
