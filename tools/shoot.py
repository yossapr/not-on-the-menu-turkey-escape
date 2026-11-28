"""Take the entry's screenshots: serve game/ locally, open each ?shot= scene in headless Edge or
Chrome at 1280x720, and save it as a JPEG under 256 KiB in screenshots/ (shots.json lists them).

    python tools/shoot.py            # every shot in shots.json
    python tools/shoot.py kitchen    # one scene, saved to out/preview-kitchen.png
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PORT = 8137
BROWSERS = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]


def browser():
    for path in BROWSERS:
        if os.path.exists(path):
            return path
    raise SystemExit("no Edge or Chrome found")


def capture(query, png):
    profile = ROOT / "out" / "edge-profile"
    subprocess.run(
        [
            browser(),
            "--headless=new",
            "--disable-gpu",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            f"--user-data-dir={profile}",
            "--window-size=1280,720",
            "--virtual-time-budget=2500",
            f"--screenshot={png}",
            f"http://localhost:{PORT}/index.html{query}",
        ],
        check=True,
        capture_output=True,
        timeout=60,
    )


def to_jpeg(png, jpg):
    image = Image.open(png).convert("RGB")
    for quality in (92, 88, 84, 80, 75, 70):
        image.save(jpg, "JPEG", quality=quality, optimize=True, progressive=True)
        if jpg.stat().st_size <= 250 * 1024:
            return quality
    raise SystemExit(f"{jpg} is over 250 KiB")


def main():
    (ROOT / "out").mkdir(exist_ok=True)
    server = subprocess.Popen(["node", "serve.ts", "--port", str(PORT)], cwd=ROOT)
    time.sleep(1.2)
    try:
        if len(sys.argv) > 1:
            for name in sys.argv[1:]:
                png = ROOT / "out" / f"preview-{name}.png"
                capture(f"?shot={name}&seed=1", png)
                print("wrote", png)
            return
        shots = json.loads((ROOT / "shots.json").read_text())
        target = ROOT / "screenshots"
        target.mkdir(exist_ok=True)
        for old in target.iterdir():
            old.unlink()
        for shot in shots:
            png = ROOT / "out" / (Path(shot["name"]).stem + ".png")
            capture(shot["query"], png)
            quality = to_jpeg(png, target / shot["name"])
            print(shot["name"], (target / shot["name"]).stat().st_size, "bytes, quality", quality)
    finally:
        server.terminate()


if __name__ == "__main__":
    main()
