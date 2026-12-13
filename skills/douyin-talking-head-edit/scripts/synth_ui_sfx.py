"""Procedural DSP UI SFX generator for talking-head motion graphics (48kHz, 16-bit stereo WAV).

Generates clean, tactile, punchy modern UI sound effects (inspired by crisp motion-design
tutorials like FredTalk / Claude / Apple Motion):
  - pop_bounce.wav    : Elastic overshoot pop for spring cards & callouts
  - whoosh_in.wav     : Smooth directional edge-peek window swoosh
  - whoosh_chapter.wav: Wide chapter transition sweep with airy chime tail
  - gather_snap.wav   : Multi-card convergence suction + crisp magnetic lock snap
  - focus_pulse.wav   : Clean marimba/glass double-tone highlight pulse
  - bubble_pop.wav    : Gentle upward droplet pop for host bubble appearance
  - mouse_click.wav   : Crisp tactile mouse click
  - bookmark_chime.wav: Warm bright two-note rising star chime
  - morph_soft.wav    : Smooth resonant filter sweep for in-place morphs
"""
from pathlib import Path
import numpy as np
import wave

RATE = 48000


def write_stereo_wav(path: Path, stereo: np.ndarray, peak_dbfs: float = -1.5):
    assert stereo.ndim == 2 and stereo.shape[1] == 2
    peak = float(np.max(np.abs(stereo)))
    if peak > 1e-8:
        target = 10.0 ** (peak_dbfs / 20.0)
        stereo = stereo * (target / peak)
    pcm = np.clip(np.rint(stereo * 32767.0), -32767, 32767).astype("<i2")
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setparams((2, 2, RATE, len(pcm), "NONE", "not compressed"))
        w.writeframes(pcm.tobytes())


def stereo_widen(mono: np.ndarray, delay_ms: float = 1.2, pan: float = 0.0) -> np.ndarray:
    d = max(1, int(RATE * delay_ms / 1000.0))
    left = mono.copy()
    right = np.concatenate([np.zeros(d), mono[:-d]]) * 0.96
    l_gain = np.sqrt(max(0.0, 0.5 * (1.0 - pan))) * np.sqrt(2.0)
    r_gain = np.sqrt(max(0.0, 0.5 * (1.0 + pan))) * np.sqrt(2.0)
    return np.column_stack([left * l_gain, right * r_gain])


def pink_noise(n: int, seed: int = 42) -> np.ndarray:
    rng = np.random.default_rng(seed)
    white = rng.standard_normal(n)
    # Paul Kellet's refined pink filter
    b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0
    out = np.zeros(n)
    for i, w in enumerate(white):
        b0 = 0.99886 * b0 + w * 0.0555179
        b1 = 0.99332 * b1 + w * 0.0750759
        b2 = 0.96900 * b2 + w * 0.1538520
        b3 = 0.86650 * b3 + w * 0.3104856
        b4 = 0.55000 * b4 + w * 0.5329522
        b5 = -0.7616 * b5 - w * 0.0168980
        out[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362
        b6 = w * 0.115926
    return out / (np.max(np.abs(out)) + 1e-8)


def time_varying_bandpass(x: np.ndarray, f_curve: np.ndarray, q: float = 2.2) -> np.ndarray:
    # State-variable filter (Chamberlin SVF) for clean sweeping whooshes
    out = np.zeros_like(x)
    low = 0.0
    band = 0.0
    for i in range(len(x)):
        fc = min(0.42 * RATE, max(40.0, f_curve[i]))
        f = 2.0 * np.sin(np.pi * fc / RATE)
        low = low + f * band
        high = x[i] - low - (1.0 / q) * band
        band = f * high + band
        out[i] = band
    return out


def synth_pop_bounce() -> np.ndarray:
    dur = 0.165
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Overshoot pitch curve: 210 Hz -> peaks at 720 Hz around 26ms -> settles at 510 Hz
    u = t / dur
    freq = 210.0 + 510.0 * (1.0 - np.exp(-t / 0.011)) - 210.0 * (1.0 - np.exp(-np.maximum(0.0, t - 0.024) / 0.045))
    phase = 2.0 * np.pi * np.cumsum(freq) / RATE
    env = (1.0 - np.exp(-t / 0.002)) * np.exp(-t / 0.042)
    # Body + warm 2nd harmonic + crisp attack transient
    tone = (0.78 * np.sin(phase) + 0.22 * np.sin(2.0 * phase + 0.4)) * env
    transient = np.sin(2.0 * np.pi * 1350.0 * t) * np.exp(-t / 0.005) * 0.25
    fade_out = np.minimum(1.0, (dur - t) / 0.015)
    return stereo_widen((tone + transient) * fade_out, delay_ms=1.1)


def synth_whoosh_in() -> np.ndarray:
    dur = 0.28
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = pink_noise(n, seed=101)
    # Sweep up rapidly then smoothly relax
    f_curve = 280.0 + 1950.0 * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.3
    filtered = time_varying_bandpass(noise, f_curve, q=1.8)
    # Smooth air envelope + faint sub warmth
    env = np.sin(np.pi * t / dur) ** 1.15
    sub = np.sin(2.0 * np.pi * (120.0 + 180.0 * (t / dur)) * t) * env * 0.18
    mono = filtered * env + sub
    # Subtle right-to-left pan motion
    pan = np.linspace(0.35, -0.1, n)
    l_g = np.sqrt(0.5 * (1.0 - pan))
    r_g = np.sqrt(0.5 * (1.0 + pan))
    return np.column_stack([mono * l_g, mono * r_g])


def synth_whoosh_chapter() -> np.ndarray:
    dur = 0.38
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = pink_noise(n, seed=202)
    f_curve = 220.0 + 2400.0 * np.sin(np.pi * (t / dur)) ** 1.2
    air = time_varying_bandpass(noise, f_curve, q=1.5) * (np.sin(np.pi * t / dur) ** 1.1)
    # Subtle glass fifth shimmer (C5=523.25, G5=783.99)
    chime_env = np.maximum(0.0, (1.0 - np.exp(-np.maximum(0, t - 0.07) / 0.018))) * np.exp(-np.maximum(0, t - 0.07) / 0.14)
    chime_env[t < 0.07] = 0.0
    chime = (0.55 * np.sin(2.0 * np.pi * 523.25 * t) + 0.45 * np.sin(2.0 * np.pi * 783.99 * t)) * chime_env * 0.38
    sub = np.sin(2.0 * np.pi * (95.0 + 140.0 * (t / dur)) * t) * (np.sin(np.pi * t / dur) ** 1.4) * 0.25
    fade = np.minimum(1.0, (dur - t) / 0.03)
    return stereo_widen((air * 0.8 + chime + sub) * fade, delay_ms=1.6)


def synth_gather_snap() -> np.ndarray:
    dur = 0.30
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # 0.00..0.14s: reverse-style suction sweep -> 0.14s: crisp magnetic lock snap
    suction_t = np.clip(t / 0.14, 0, 1)
    noise = pink_noise(n, seed=303)
    f_curve = 300.0 + 2300.0 * (suction_t ** 2.0)
    suction = time_varying_bandpass(noise, f_curve, q=2.0) * (suction_t ** 1.8) * (t < 0.15)
    t_snap = np.maximum(0.0, t - 0.135)
    active = (t >= 0.135).astype(float)
    thump_freq = 280.0 * np.exp(-t_snap / 0.025) + 110.0
    thump = np.sin(2.0 * np.pi * np.cumsum(thump_freq) / RATE) * np.exp(-t_snap / 0.035) * active * 0.75
    lock = (0.65 * np.sin(2.0 * np.pi * 659.25 * t_snap) + 0.35 * np.sin(2.0 * np.pi * 1318.5 * t_snap)) * np.exp(-t_snap / 0.055) * active * 0.55
    mono = (suction * 0.75 + thump + lock) * np.minimum(1.0, (dur - t) / 0.02)
    return stereo_widen(mono, delay_ms=0.9)


def synth_focus_pulse() -> np.ndarray:
    dur = 0.19
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Quick double glass tap (E5 -> A5)
    e1 = (1.0 - np.exp(-t / 0.002)) * np.exp(-t / 0.045)
    n1 = (0.8 * np.sin(2.0 * np.pi * 659.25 * t) + 0.2 * np.sin(2.0 * np.pi * 1318.5 * t)) * e1
    t2 = np.maximum(0.0, t - 0.048)
    a2 = (t >= 0.048).astype(float)
    e2 = (1.0 - np.exp(-t2 / 0.002)) * np.exp(-t2 / 0.065) * a2
    n2 = (0.8 * np.sin(2.0 * np.pi * 880.0 * t2) + 0.2 * np.sin(2.0 * np.pi * 1760.0 * t2)) * e2
    mono = (n1 * 0.65 + n2 * 0.85) * np.minimum(1.0, (dur - t) / 0.015)
    return stereo_widen(mono, delay_ms=1.0)


def synth_bubble_pop() -> np.ndarray:
    dur = 0.11
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 360.0 + 460.0 * (1.0 - np.exp(-t / 0.022))
    phase = 2.0 * np.pi * np.cumsum(freq) / RATE
    env = (1.0 - np.exp(-t / 0.002)) * np.exp(-t / 0.026)
    mono = np.sin(phase) * env * np.minimum(1.0, (dur - t) / 0.01)
    return stereo_widen(mono, delay_ms=0.8)


def synth_mouse_click() -> np.ndarray:
    dur = 0.055
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(404)
    tick = rng.standard_normal(n) * np.exp(-t / 0.0025) * 0.65
    body = np.sin(2.0 * np.pi * 1650.0 * t) * np.exp(-t / 0.0045) * 0.55
    low = np.sin(2.0 * np.pi * 320.0 * t) * np.exp(-t / 0.009) * 0.35
    return stereo_widen(tick + body + low, delay_ms=0.4)


def synth_bookmark_chime() -> np.ndarray:
    dur = 0.44
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Two-note sparkling bell: E5 (659.25) -> B5 (987.77) + gentle E6 shimmer
    e1 = (1.0 - np.exp(-t / 0.003)) * np.exp(-t / 0.11)
    n1 = (0.75 * np.sin(2.0 * np.pi * 659.25 * t) + 0.25 * np.sin(2.0 * np.pi * 1318.5 * t)) * e1
    t2 = np.maximum(0.0, t - 0.065)
    a2 = (t >= 0.065).astype(float)
    e2 = (1.0 - np.exp(-t2 / 0.003)) * np.exp(-t2 / 0.17) * a2
    n2 = (0.68 * np.sin(2.0 * np.pi * 987.77 * t2) + 0.22 * np.sin(2.0 * np.pi * 1975.5 * t2) + 0.10 * np.sin(2.0 * np.pi * 1318.5 * t2)) * e2
    mono = (n1 * 0.6 + n2 * 0.9) * np.minimum(1.0, (dur - t) / 0.025)
    return stereo_widen(mono, delay_ms=1.5)


def synth_morph_soft() -> np.ndarray:
    dur = 0.24
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = pink_noise(n, seed=505)
    f_curve = 420.0 + 1100.0 * np.sin(np.pi * t / dur)
    air = time_varying_bandpass(noise, f_curve, q=2.4) * np.sin(np.pi * t / dur)
    bell = np.sin(2.0 * np.pi * (440.0 + 180.0 * (t / dur)) * t) * (np.sin(np.pi * t / dur) ** 1.3) * 0.28
    return stereo_widen(air * 0.75 + bell, delay_ms=1.3)


def synth_stamp_thud() -> np.ndarray:
    """Heavy rubber stamp impact + low-end desk punch."""
    dur = 0.26
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(606)
    impact_noise = time_varying_bandpass(rng.standard_normal(n), np.full(n, 380.0), q=1.1)
    punch_freq = 165.0 * np.exp(-t / 0.022) + 54.0
    sub = np.sin(2.0 * np.pi * np.cumsum(punch_freq) / RATE) * np.exp(-t / 0.075) * 0.92
    snap = impact_noise * np.exp(-t / 0.014) * 0.55
    body = np.sin(2.0 * np.pi * 240.0 * t) * np.exp(-t / 0.032) * 0.35
    mono = (sub + snap + body) * np.minimum(1.0, (dur - t) / 0.02)
    return stereo_widen(mono, delay_ms=0.7)


def synth_tile_pop() -> np.ndarray:
    """Short crisp wood/marimba tile particle pop for cascades & calendars."""
    dur = 0.085
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    freq = 420.0 + 460.0 * (1.0 - np.exp(-t / 0.008))
    phase = 2.0 * np.pi * np.cumsum(freq) / RATE
    env = (1.0 - np.exp(-t / 0.0015)) * np.exp(-t / 0.024)
    tone = (0.76 * np.sin(phase) + 0.24 * np.sin(2.0 * phase)) * env
    tick = np.sin(2.0 * np.pi * 1950.0 * t) * np.exp(-t / 0.004) * 0.22
    return stereo_widen((tone + tick) * np.minimum(1.0, (dur - t) / 0.008), delay_ms=0.6)


def synth_switch_clack() -> np.ndarray:
    """Crisp mechanical UI toggle clack."""
    dur = 0.095
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(707)
    n1 = rng.standard_normal(n) * np.exp(-t / 0.003) * 0.5
    c1 = np.sin(2.0 * np.pi * 920.0 * t) * np.exp(-t / 0.008) * 0.55
    t2 = np.maximum(0.0, t - 0.024)
    a2 = (t >= 0.024).astype(float)
    c2 = np.sin(2.0 * np.pi * 610.0 * t2) * np.exp(-t2 / 0.014) * a2 * 0.65
    mono = (n1 + c1 + c2) * np.minimum(1.0, (dur - t) / 0.008)
    return stereo_widen(mono, delay_ms=0.5)


def synth_book_slam() -> np.ndarray:
    """Hollow warm hardcover book drop onto studio table."""
    dur = 0.22
    n = int(RATE * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    noise = pink_noise(n, seed=808)
    slap = time_varying_bandpass(noise, np.full(n, 680.0), q=1.3) * np.exp(-t / 0.018) * 0.65
    thump_f = 135.0 * np.exp(-t / 0.028) + 68.0
    thump = np.sin(2.0 * np.pi * np.cumsum(thump_f) / RATE) * np.exp(-t / 0.055) * 0.85
    mono = (slap + thump) * np.minimum(1.0, (dur - t) / 0.02)
    return stereo_widen(mono, delay_ms=1.0)


GENERATORS = {
    "pop_bounce.wav": synth_pop_bounce,
    "whoosh_in.wav": synth_whoosh_in,
    "whoosh_chapter.wav": synth_whoosh_chapter,
    "gather_snap.wav": synth_gather_snap,
    "focus_pulse.wav": synth_focus_pulse,
    "bubble_pop.wav": synth_bubble_pop,
    "mouse_click.wav": synth_mouse_click,
    "bookmark_chime.wav": synth_bookmark_chime,
    "morph_soft.wav": synth_morph_soft,
    "stamp_thud.wav": synth_stamp_thud,
    "tile_pop.wav": synth_tile_pop,
    "switch_clack.wav": synth_switch_clack,
    "book_slam.wav": synth_book_slam,
}


def main():
    here = Path(__file__).resolve().parent
    out_dir = here.parent / "assets" / "sfx" / "procedural"
    out_dir.mkdir(parents=True, exist_ok=True)
    for filename, fn in GENERATORS.items():
        wav = fn()
        dest = out_dir / filename
        write_stereo_wav(dest, wav, peak_dbfs=-1.5)
        peak_db = 20.0 * np.log10(max(1e-8, float(np.max(np.abs(wav)))))
        print(f"Generated {filename:20s} ({len(wav)/RATE:.3f}s) -> {dest}")


if __name__ == "__main__":
    main()
