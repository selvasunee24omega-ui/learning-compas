"""Original watercolour-style illustrations for Living Learning Compass, painted in code (no third-party images).
Each shape is a soft wash: filled with its colour, given a slightly darker edge, blurred a little and laid on
textured paper, so the result reads like a gentle watercolour in the brand palette."""
import math, random, sys
import numpy as np
import cairocffi as cairo
from PIL import Image, ImageFilter

W, H = 1200, 750
rng = random.Random(7)

def hexrgb(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))

def paper():
    noise = np.random.default_rng(3).normal(0, 1, (H // 2, W // 2)).astype(np.float32)
    img = Image.fromarray(np.uint8(np.clip(128 + noise * 40, 0, 255))).resize((W, H), Image.BILINEAR).filter(ImageFilter.GaussianBlur(1.2))
    tex = (np.asarray(img, np.float32) - 128) / 128 * 6
    base = np.array([250, 247, 239], np.float32)
    return np.clip(base[None, None, :] + tex[..., None], 0, 255)

def wash(canvas, draw, colour, alpha=0.55, blur=2.5, edge=0.25):
    surf = cairo.ImageSurface(cairo.FORMAT_A8, W, H)
    ctx = cairo.Context(surf); ctx.set_source_rgba(0, 0, 0, 1); draw(ctx); ctx.fill()
    m = np.ndarray((H, surf.get_stride()), np.uint8, surf.get_data())[:, :W].astype(np.float32) / 255
    mi = Image.fromarray(np.uint8(m * 255))
    soft = np.asarray(mi.filter(ImageFilter.GaussianBlur(blur)), np.float32) / 255
    inner = np.asarray(mi.filter(ImageFilter.GaussianBlur(blur * 4)), np.float32) / 255
    rim = np.clip(soft - inner, 0, 1) * edge * 3          # pigment gathers at the edge of a wash
    grain = np.asarray(Image.fromarray(np.uint8(np.random.default_rng(rng.randrange(9999)).uniform(0, 255, (H // 4, W // 4)))).resize((W, H), Image.BICUBIC), np.float32) / 255
    a = np.clip(soft * alpha * (0.82 + 0.3 * grain) + rim, 0, 1)[..., None]
    c = np.array(hexrgb(colour), np.float32) * 255
    canvas[:] = canvas * (1 - a) + (canvas * c / 255) * a   # multiply, like transparent pigment

def blob(cx, cy, rx, ry, wob=0.12, n=48):
    def d(ctx):
        pts = []
        for i in range(n):
            t = 2 * math.pi * i / n
            r = 1 + wob * (math.sin(3 * t + rng.random()) * 0.5 + (rng.random() - .5) * .5)
            pts.append((cx + rx * r * math.cos(t), cy + ry * r * math.sin(t)))
        ctx.move_to(*pts[0])
        for p in pts[1:]: ctx.line_to(*p)
        ctx.close_path()
    return d

def band(y0, amp, freq, phase, bottom=H):
    def d(ctx):
        ctx.move_to(0, bottom)
        for x in range(0, W + 20, 20):
            ctx.line_to(x, y0 + amp * math.sin(x / W * freq * math.pi + phase) + amp * .3 * math.sin(x / 37 + phase))
        ctx.line_to(W, bottom); ctx.close_path()
    return d

def blade(x, base, height, lean, width=7):
    def d(ctx):
        tip = (x + lean, base - height)
        ctx.move_to(x - width, base); ctx.curve_to(x - width * .5, base - height * .5, tip[0] - 2, tip[1] + height * .2, *tip)
        ctx.curve_to(tip[0] + 2, tip[1] + height * .2, x + width * .5, base - height * .5, x + width, base); ctx.close_path()
    return d

def leaf(cx, cy, length, angle, width=.38):
    def d(ctx):
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle)
        ctx.move_to(0, 0); ctx.curve_to(length * .3, -length * width, length * .75, -length * width * .8, length, 0)
        ctx.curve_to(length * .75, length * width * .8, length * .3, length * width, 0, 0); ctx.close_path(); ctx.restore()
    return d

def save(canvas, path):
    img = Image.fromarray(np.uint8(np.clip(canvas, 0, 255)))
    img.save(path, quality=86)

def pond(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, 470), '#DCE6EC', .7, 30)                       # soft sky
    wash(cv, blob(900, 150, 260, 90, .3), '#EFE3EC', .45, 40)                 # lavender cloud
    wash(cv, band(330, 26, 2.2, .6, 470), '#C9D3BC', .55, 6)                  # far hills
    wash(cv, band(390, 16, 3.1, 2.1, 470), '#A9B98F', .5, 5)                  # near hills
    wash(cv, band(440, 6, 4, 1, H), '#B9CDD3', .65, 4)                        # water
    wash(cv, band(520, 8, 5, 2, H), '#9FB8C0', .35, 8)
    for i in range(14):                                                        # ripples
        x = rng.uniform(150, 1100); y = rng.uniform(470, 700)
        wash(cv, blob(x, y, rng.uniform(40, 120), 3, .05), '#F4F1E8', .5, 1.5, 0)
    for x, y, r in [(330, 600, 70), (470, 650, 55), (760, 620, 80), (620, 700, 45), (960, 680, 60)]:   # lily pads
        wash(cv, blob(x, y, r, r * .32, .08), '#8FA376', .7, 2)
        wash(cv, blob(x + r * .2, y - r * .05, r * .5, r * .12, .1), '#B5C49C', .5, 2, 0)
    for x, y in [(780, 600), (480, 637)]:                                        # lotus
        for k in range(5):
            wash(cv, leaf(x, y, 34, -math.pi / 2 + (k - 2) * .45, .3), '#E7B9A6', .75, 1.5)
    for side in (range(20, 300, 14), range(1000, 1190, 13)):                    # reeds
        for x in side:
            h = rng.uniform(160, 330)
            wash(cv, blade(x, 560 + rng.uniform(-10, 30), h, rng.uniform(-40, 40), rng.uniform(3, 6)), rng.choice(['#6F7F4E', '#8C9A63', '#A3A574', '#626F46']), .6, 1.4)
            if rng.random() < .25:
                wash(cv, blob(x + rng.uniform(-20, 20), 560 - h + 20, 6, 26, .05), '#9C7F5E', .6, 1.5)
    dx, dy = 640, 300                                                            # dragonfly
    for a, l in [(-.25, 120), (.25, 120), (-.05, 105), (.05, 105)]:
        side = -1 if a < 0 or (a == -.05) else 1
        wash(cv, leaf(dx, dy, l, (math.pi if side < 0 else 0) + a * side * 2, .22), '#D7E2E6', .55, 1.5, .5)
    wash(cv, blob(dx, dy + 70, 6, 75, .02), '#4F6E73', .85, 1.2)
    wash(cv, blob(dx, dy - 6, 10, 10, .02), '#3F5A5F', .9, 1.2)
    save(cv, path)

def meadow(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, 500), '#E7EDE8', .7, 40)                       # sky
    wash(cv, blob(860, 200, 95, 95, .02), '#F3DFA9', .8, 12)                  # sun
    wash(cv, blob(300, 150, 240, 70, .3), '#ECE4F0', .5, 36)                  # cloud
    wash(cv, band(380, 40, 1.6, .2, H), '#C6D0B6', .6, 6)                     # hills
    wash(cv, band(450, 28, 2.4, 1.7, H), '#A6B585', .6, 5)
    wash(cv, band(540, 18, 3.4, .9, H), '#8A9B66', .55, 4)
    for x0 in (180, 520, 980):                                                 # distant trees
        wash(cv, blob(x0, 400, 46, 60, .25), '#7C8C5A', .55, 3)
        wash(cv, band(0, 0, 1, 0, 0), '#000000', 0)
    for k in range(5):                                                         # birds
        x, y = 560 + k * 46, 190 + (k % 2) * 22 + k * 6
        wash(cv, leaf(x, y, 18, -.35, .16), '#6A4E7F', .7, .8, 0); wash(cv, leaf(x, y, 18, math.pi + .35, .16), '#6A4E7F', .7, .8, 0)
    for k in range(9):                                                         # foreground botanicals
        x = 60 + k * 30 + rng.uniform(-8, 8); base = H + 10
        wash(cv, blade(x, base, rng.uniform(150, 260), rng.uniform(-30, 50), 3.5), '#626F46', .55, 1.2)
    for k in range(8):
        wash(cv, leaf(150 + rng.uniform(-60, 120), 600 + rng.uniform(-60, 80), rng.uniform(50, 80), rng.uniform(-2.4, -.6), .32), rng.choice(['#7C8C5A', '#9AA86F']), .6, 1.5)
    for x, y in [(1040, 640), (1110, 600), (980, 690)]:                          # lavender flowers
        wash(cv, blade(x, H + 10, H + 10 - y, 0, 2.5), '#626F46', .6, 1)
        for j in range(6): wash(cv, blob(x + rng.uniform(-4, 4), y + j * 12, 8, 6, .2), '#A89BB8', .75, 1.2)
    save(cv, path)

if __name__ == '__main__':
    pond(sys.argv[1]); meadow(sys.argv[2])
