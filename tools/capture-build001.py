"""Record an NNB gameplay canvas via Playwright, using the game's 60 Hz review hook.

Requires python-playwright, Chromium and ffmpeg. Run against a local HTTP server.
Captures the live renderer without the DOM controls or audio. Output timestamps
are simulation time, independent of the capture machine's rendering speed.
"""
import argparse
import base64
import shutil
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("output", type=Path)
parser.add_argument("--url", default="http://127.0.0.1:8000/suite-2021-space.html")
parser.add_argument("--movement", action="store_true")
parser.add_argument("--fps", type=int, default=10, choices=[10, 12, 15, 20, 30, 60])
parser.add_argument("--width", type=int, default=640)
parser.add_argument("--height", type=int, default=400)
parser.add_argument("--mobile", action="store_true")
args = parser.parse_args()
if args.movement and args.fps != 15:
    parser.error("Use --fps 15 for the movement input timeline")
if args.output.exists():
    parser.error("Choose a new output path")

# Input edges at 15 fps. The only test placement is the transition to the bag.
events = {
    0: "+z +w", 20: "-w", 24: "+d +b", 43: "-b -d -z",
    48: "+a +Shift", 63: "-Shift -a", 68: "+s +d", 77: "-s -d",
    83: "+Space", 84: "-Space", 97: "+c", 107: "-c", 114: "+d +x",
    116: "-x", 121: "-d", 128: "+r", 129: "-r", 285: "+d", 301: "-d",
    310: "+w", 330: "-w", 339: "+e", 340: "-e", 351: "+j", 352: "-j",
    354: "+k", 355: "-k", 368: "+f", 369: "-f", 375: "+u", 376: "-u",
    384: "+i", 385: "-i", 396: "+t", 397: "-t", 403: "+Space", 408: "+c",
    415: "-Space -c", 420: "+s +c", 425: "-s -c", 432: "+a +x", 434: "-x",
    442: "-a",
}

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page(viewport={"width": args.width, "height": args.height},
                            has_touch=args.mobile, is_mobile=args.mobile)
    errors = []
    page.on("pageerror", lambda err: errors.append(str(err)))
    page.goto(args.url+"?test=1&manual=1", wait_until="domcontentloaded")
    page.wait_for_function("""window.suiteReview?.state().authored &&
                            !document.querySelector('#hud').hidden""", timeout=120000)
    process = subprocess.Popen([
        "ffmpeg", "-loglevel", "error", "-f", "image2pipe", "-vcodec", "mjpeg",
        "-framerate", str(args.fps), "-i", "-", "-an", "-pix_fmt", "yuv420p",
        "-c:v", "libx264", "-crf", "17", "-movflags", "+faststart", str(args.output)
    ], stdin=subprocess.PIPE)
    try:
        for i in range((30 if args.movement else 300)*args.fps):
            if args.movement:
                if i == 333:
                    page.evaluate("suiteReview.place(0,8)")
                for key in events.get(i, "").split():
                    send = page.keyboard.down if key[0] == "+" else page.keyboard.up
                    send(key[1:])
            jpeg = page.evaluate("""ticks=>{
                suiteReview.step(ticks);
                return document.querySelector('body>canvas')
                  .toDataURL('image/jpeg',.92).split(',')[1];
            }""", 60//args.fps)
            if errors:
                raise RuntimeError(errors)
            process.stdin.write(base64.b64decode(jpeg))
    finally:
        process.stdin.close()
        process.wait()
        browser.close()
    if process.returncode:
        raise RuntimeError("Video encoder failed")
