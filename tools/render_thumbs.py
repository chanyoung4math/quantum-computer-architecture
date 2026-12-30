"""3D 모델에서 갤러리 그림(img/*.webp)을 다시 만든다.
   준비: pip install playwright && playwright install chromium
   실행: python3 -m http.server 8000 을 켜 둔 채 python3 tools/render_thumbs.py"""
import base64, pathlib
from playwright.sync_api import sync_playwright

out = pathlib.Path(__file__).parent.parent / "img"
with sync_playwright() as p:
    page = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]).new_page()
    page.goto("http://localhost:8000/tools/thumbs.html")
    page.wait_for_function("window.ready")
    for name in page.evaluate("ids"):
        for outline in (False, True):
            url = page.evaluate("([n, o]) => shot(n, o)", [name, outline])
            (out / f"{name}{'-outline' if outline else ''}.webp").write_bytes(base64.b64decode(url.split(",")[1]))
            print(name, outline)
