"""Helpers: read sources from Yandex Disk by URL."""
import json, re, subprocess, urllib.request, urllib.parse as up
import numpy as np

KEY = "https://disk.yandex.ru/d/USczs57jy80hYA"
CAM1, CAM2 = "/1/C0001.MP4", "/2/C0019.MP4"
MIC = "/звук с микрофона/1256 - 29 Nov 2026/Stereo Mix.wav"
START, DUR = 900, 120          # position on CAM2's timeline, seconds
BEFORE, AFTER = 200, 100       # search range for the sync offset
SR = 8000
NET = ["-reconnect", "1", "-reconnect_streamed", "1", "-reconnect_on_network_error", "1",
       "-reconnect_delay_max", "20"]
VARIANTS = {"4mbit": 4, "12mbit": 12, "52mbit": 52}

def href(path):
    q = up.urlencode({"public_key": KEY, "path": path})
    u = "https://cloud-api.yandex.net/v1/disk/public/resources/download?" + q
    return json.load(urllib.request.urlopen(u, timeout=60))["href"]

def audio(path, ss, dur):
    r = subprocess.run(["ffmpeg", "-v", "error", *NET, "-ss", str(ss), "-t", str(dur), "-i", href(path),
                        "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32)
    print(path, "audio seconds:", len(x) / SR, flush=True)
    return x

def locate(ref, hay):
    """Position of ref in hay (seconds), GCC-PHAT, plus peak-to-runner-up ratio."""
    n = 1 << int(np.ceil(np.log2(len(ref) + len(hay))))
    c = np.fft.rfft(hay, n) * np.conj(np.fft.rfft(ref, n))
    f = np.fft.rfftfreq(n, 1 / SR)
    c = c / (np.abs(c) + 1e-9) * ((f > 150) & (f < 3500))
    cc = np.abs(np.fft.irfft(c, n)[: len(hay) - len(ref) + 1])
    k = int(cc.argmax()); peak = cc[k]
    cc[max(0, k - SR // 5): k + SR // 5] = 0
    return k / SR, float(peak / cc.max())

