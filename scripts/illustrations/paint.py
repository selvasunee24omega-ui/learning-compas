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

def wash(canvas, draw, colour, alpha=0.55, blur=2.5, edge=0.25, opaque=False):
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
    if opaque: canvas[:] = canvas * (1 - a) + c * a        # gouache-like: a light shape over a darker wash (roots, water)
    else: canvas[:] = canvas * (1 - a) + (canvas * c / 255) * a   # multiply, like transparent pigment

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

def stage_canvas(sky, ground):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), sky, .7, 30)
    if ground: wash(cv, band(H * .78, 14, 3, .4, H), ground, .65, 6)
    return cv

def dragonfly(cv, x, y, s=1.0, angle=0, wing='#D7E2E6', body='#4F6E73', alpha=.85):
    for a, l in [(-.25, 120), (.25, 120), (-.05, 105), (.05, 105)]:
        side = -1 if a < 0 else 1
        wash(cv, leaf(x, y, l * s, angle + (math.pi if side < 0 else 0) + a * side * 2, .22), wing, .6, 1.5, .5)
    wash(cv, blob(x + math.sin(-angle) * 70 * s, y + math.cos(angle) * 70 * s, 7 * s, 78 * s, .02), body, alpha, 1.2)
    wash(cv, blob(x, y - 6 * s, 12 * s, 12 * s, .02), '#3F5A5F', .9, 1.2)

def stage_egg(path):
    cv = stage_canvas('#BFD3D6', None)
    wash(cv, band(0, 0, 1, 0, 120), '#E9EEEA', .6, 20)                            # surface light
    for k in range(5):                                                             # water weed
        wash(cv, blade(150 + k * 220, H + 20, rng.uniform(450, 650), rng.uniform(-80, 80), 10), '#7E9A6A', .6, 2)
    for k in range(7):
        wash(cv, leaf(560, 200 + k * 75, 160, rng.choice([-.4, math.pi + .4]), .3), '#8FAF72', .65, 2)
    for k in range(26):                                                            # eggs
        x, y = 560 + rng.uniform(-80, 80), 200 + k * 18 + rng.uniform(-6, 6)
        wash(cv, blob(x, y, 11, 9, .05), '#C88A4E', .85, 1.2)
    for k in range(12): wash(cv, blob(rng.uniform(80, 1100), rng.uniform(100, 700), 4, 4, 0), '#F4F7F2', .7, 1, 0)
    save(cv, path)

def stage_nymph(path):
    cv = stage_canvas('#C4D6D3', '#D8C9A8')
    for k in range(40): wash(cv, blob(rng.uniform(0, W), rng.uniform(H * .8, H), rng.uniform(4, 10), rng.uniform(3, 7), .1), rng.choice(['#B9A57E', '#9C8B6A', '#CDBF9C']), .7, 1)
    for k in range(4): wash(cv, blade(120 + k * 320, H, rng.uniform(300, 520), rng.uniform(-60, 60), 6), '#8FA97A', .55, 2)
    cx, cy = 600, 470                                                              # nymph: stout body, legs, big eyes
    wash(cv, blob(cx + 60, cy, 170, 46, .04), '#7D7A4F', .8, 1.5)
    for k in range(6): wash(cv, blob(cx - 20 + k * 45, cy + 8, 6, 30, .05), '#5F5D3B', .5, 1, 0)
    wash(cv, blob(cx - 130, cy - 4, 52, 40, .05), '#6E6B45', .85, 1.5)
    for ex in (-150, -112): wash(cv, blob(cx + ex, cy - 28, 18, 16, .02), '#3F4A3A', .85, 1)
    for k, (dx, ang) in enumerate([(-70, 2.3), (-20, 2.0), (30, 1.4), (-70, -2.3), (-20, -2.0), (30, -1.4)]):
        wash(cv, leaf(cx + dx, cy + (30 if ang > 0 else -30), 120, ang, .07), '#5F5D3B', .8, 1)
    save(cv, path)

def stage_emergence(path):
    cv = stage_canvas('#DCE6D6', None)
    wash(cv, band(H * .72, 10, 3, 1, H), '#B9CDD3', .6, 4)
    wash(cv, blade(520, H + 10, H + 40, 30, 14), '#7C8C5A', .75, 1.5)              # reed
    wash(cv, blade(820, H + 10, H - 50, -40, 9), '#9AA86F', .55, 1.5)
    wash(cv, blob(500, 470, 34, 95, .06), '#B49A6A', .6, 1.5, .6)                 # empty skin (exuvia)
    wash(cv, blob(492, 380, 26, 22, .05), '#A88E5E', .55, 1.5, .6)
    wash(cv, blob(560, 300, 14, 120, .03), '#6E8A6C', .8, 1.2)                   # new adult, wings still crumpled
    wash(cv, blob(560, 175, 18, 18, .03), '#4F6E73', .85, 1.2)
    for a in (-.5, .5, -.3, .3): wash(cv, leaf(560, 200, 80, math.pi / 2 + a, .18), '#E7EEE6', .7, 1.5, .5)
    save(cv, path)

def stage_adult(path):
    cv = stage_canvas('#CFE0EA', None)
    wash(cv, blob(300, 160, 260, 80, .3), '#EAF1F4', .6, 30)
    wash(cv, blade(600, H + 10, H + 10 - 120, 10, 9), '#7C8C5A', .8, 1.5)          # perch stem
    dragonfly(cv, 600, 250, 1.6, 0, '#E5EEF2', '#B07A3E', .9)
    save(cv, path)

def stages(dir):
    stage_egg(dir + '/stage-egg.jpg'); stage_nymph(dir + '/stage-nymph.jpg'); stage_emergence(dir + '/stage-emergence.jpg'); stage_adult(dir + '/stage-adult.jpg')

def moon_phase(path, lit):
    """lit: fraction lit, -1..1; positive = right side lit (northern view). Light areas are left as bare paper."""
    cv = paper()
    cx, cy, r = W / 2, H * .42, 180
    f = abs(lit); right = lit >= 0
    stars = [(rng.uniform(0, W), rng.uniform(0, H * .7)) for _ in range(45)]
    stars = [(x, y) for x, y in stars if math.hypot(x - cx, y - cy) > r + 20]
    def sky(ctx):
        ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        ctx.rectangle(0, 0, W, H)
        ctx.new_sub_path(); ctx.arc(cx, cy, r, 0, 2 * math.pi)
        for x, y in stars: ctx.new_sub_path(); ctx.arc(x, y, rng.uniform(1.5, 3), 0, 2 * math.pi)
    wash(cv, sky, '#33405A', .9, 1.2, 0)
    wash(cv, band(H * .82, 20, 2.4, .7, H), '#1F2A2A', .7, 6)
    def lit_path(ctx):
        s = 1 if right else -1
        n = 60
        for i in range(n + 1):
            t = -math.pi / 2 + math.pi * i / n
            ctx.line_to(cx + s * r * math.cos(t), cy + r * math.sin(t))
        k = r * (1 - 2 * f)
        for i in range(n + 1):
            t = math.pi / 2 - math.pi * i / n
            ctx.line_to(cx + s * k * math.cos(t), cy + r * math.sin(t))
        ctx.close_path()
    def unlit(ctx):
        ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        ctx.arc(cx, cy, r, 0, 2 * math.pi); ctx.close_path()
        if f > 0.02: ctx.new_sub_path(); lit_path(ctx)
    wash(cv, unlit, '#5C6680', .75, 1.5, 0)
    wash(cv, blob(cx, cy, r, r, 0), '#EFE6C8', .25, 2, .4)                   # warm moonlight tint over the disc
    for (dx, dy, rr) in [(-50, -40, 28), (40, 30, 20), (-20, 70, 16), (70, -60, 14)]:
        wash(cv, blob(cx + dx, cy + dy, rr, rr * .8, .1), '#B9B096', .35, 1.5, 0)
    save(cv, path)

def moon_set(dir):
    for name, lit in [('moon-crescent', .2), ('moon-quarter', .5), ('moon-gibbous', .8), ('moon-full', 1), ('moon-waning', -.3)]:
        moon_phase(f'{dir}/{name}.jpg', lit)


def soil_canvas():
    """A cut-away: soft sky above, a band of soil below, so roots and shoots can both be seen."""
    cv = paper()
    wash(cv, band(0, 0, 1, 0, 420), '#E4ECE2', .7, 30)
    wash(cv, band(410, 8, 2.5, .7, H), '#C9AE86', .6, 4)
    wash(cv, band(470, 10, 3.3, 2.0, H), '#B39670', .35, 8)
    for k in range(70):
        wash(cv, blob(rng.uniform(0, W), rng.uniform(440, H), rng.uniform(3, 9), rng.uniform(2, 6), .2), rng.choice(['#9C8162', '#C2A983', '#8B7357']), .55, 1, 0)
    return cv

def bean(cv, x, y, s=1.0, angle=0.0, swollen=False, split=False):
    rx, ry = (62, 40) if swollen else (50, 30)
    def d(ctx):
        ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s)
        ctx.move_to(-rx, 0)
        ctx.curve_to(-rx, -ry * 1.3, rx, -ry * 1.3, rx, 0)
        ctx.curve_to(rx, ry * .9, rx * .25, ry * .7, 0, ry * .45)          # the little dent of the hilum
        ctx.curve_to(-rx * .25, ry * .7, -rx, ry * .9, -rx, 0)
        ctx.close_path(); ctx.restore()
    wash(cv, d, '#D8B48A' if swollen else '#B9895A', .85, 1.4, .5)
    if split: wash(cv, blob(x - 8 * s, y - 14 * s, 30 * s, 5 * s, .05), '#F2E6CF', .8, 1.2, 0)

def root(cv, x, y, length, lean=0, width=5, hairs=False):
    wash(cv, blade(x, y, -length, lean, width), '#F4ECDA', .95, 1.0, .2, opaque=True)   # negative height grows downward
    if hairs:
        for k in range(10):
            yy = y + length * (.25 + k * .065); xx = x + lean * (yy - y) / length
            wash(cv, leaf(xx, yy, rng.uniform(16, 28), rng.choice([.5, math.pi - .5]), .05), '#F4ECDA', .85, .8, 0, opaque=True)

def shoot(cv, x, base, height, lean=0, width=5):
    wash(cv, blade(x, base, height, lean, width), '#8FA46A', .85, 1.2)

def seed_dry(path):
    cv = soil_canvas()
    bean(cv, 600, 560, 2.4, -.15)
    for k in range(4): wash(cv, blob(rng.uniform(250, 950), rng.uniform(600, 720), 22, 14, .2), '#A98C66', .5, 2)
    save(cv, path)

def seed_swollen(path):
    cv = soil_canvas()
    for k in range(22): wash(cv, blob(600 + rng.uniform(-230, 230), 560 + rng.uniform(-110, 110), 8, 8, 0), '#CFE1E6', .85, 1, 0, opaque=True)   # water around the seed
    bean(cv, 600, 560, 2.5, -.15, swollen=True, split=True)
    save(cv, path)

def seed_root(path):
    cv = soil_canvas()
    root(cv, 560, 610, 125, -25, 11, hairs=True)
    bean(cv, 600, 560, 2.4, -.15, swollen=True, split=True)
    save(cv, path)

def seed_shoot(path):
    cv = soil_canvas()
    root(cv, 575, 600, 140, -20, 9, hairs=True)
    root(cv, 590, 605, 100, 60, 6)
    shoot(cv, 600, 560, 290, -10, 10)
    for a in (-.55, math.pi + .55): wash(cv, leaf(590, 280, 120, a, .42), '#A8BC7C', .85, 1.5)       # seed leaves
    bean(cv, 615, 545, 1.6, .3, swollen=True, split=True)
    save(cv, path)

def seedling(path):
    cv = soil_canvas()
    wash(cv, blob(930, 120, 70, 70, .02), '#F3DFA9', .8, 12)
    for dx, l, ang in [(-10, 170, -20), (30, 130, 40), (-40, 110, -70), (10, 150, 10)]: root(cv, 600 + dx, 470, l + 40, ang, 7, hairs=dx == -10)
    shoot(cv, 600, 470, 380, 10, 11)
    for a in (-.6, math.pi + .6): wash(cv, leaf(602, 300, 70, a, .4), '#B5C49C', .8, 1.5)
    for (yy, a) in [(220, -.7), (180, math.pi + .7), (130, -.4)]: wash(cv, leaf(608, yy, 170, a, .38), '#7C9456', .85, 1.5)
    save(cv, path)

def seed_set(dir):
    seed_dry(dir + '/seed-dry.jpg'); seed_swollen(dir + '/seed-swollen.jpg'); seed_root(dir + '/seed-root.jpg')
    seed_shoot(dir + '/seed-shoot.jpg'); seedling(dir + '/seedling.jpg')

def table_canvas(sky='#ECE7EF'):
    """An indoor still life: a soft wall and a wooden table top."""
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), sky, .55, 40)
    wash(cv, band(500, 4, 1.5, .3, H), '#C9A77E', .6, 3)
    wash(cv, band(540, 6, 2.5, 1.1, H), '#B48E63', .3, 10)
    return cv

def rect(x, y, w, h):
    def d(ctx): ctx.rectangle(x, y, w, h)
    return d

def wave(x0, x1, y, amp, cycles, width=4, envelope=True):
    """A wavy line drawn as a thin filled ribbon (for vibrating strings and sound)."""
    def d(ctx):
        n = 160
        pts = [(x0 + (x1 - x0) * i / n, y + amp * math.sin(cycles * 2 * math.pi * i / n) * (math.sin(math.pi * i / n) if envelope else 1)) for i in range(n + 1)]
        ctx.move_to(pts[0][0], pts[0][1] - width / 2)
        for px, py in pts[1:]: ctx.line_to(px, py - width / 2)
        for px, py in reversed(pts): ctx.line_to(px, py + width / 2)
        ctx.close_path()
    return d

def pitch_band(path):
    cv = table_canvas()
    wash(cv, rect(330, 400, 540, 150), '#C89F6E', .8, 2)                 # a box, seen from the front
    wash(cv, rect(330, 360, 540, 40), '#DDBF92', .8, 2)                   # its top edge
    wash(cv, blob(600, 470, 110, 36, .03), '#6E4F33', .75, 2)               # the sound hole
    for k, (amp, w) in enumerate([(34, 6), (0, 5)]):                      # a plucked band (blurred) and a still one
        y = 440 + k * 55
        if amp:
            for j in range(3): wash(cv, wave(300, 900, y, amp * (1 - j * .35) * (1 if j % 2 == 0 else -1), 1, 6), '#6A4E7F', .55, 1.5, .2)
        else: wash(cv, rect(300, y - 3, 600, 7), '#6A4E7F', .85, 1.2)
    save(cv, path)

def pitch_drum(path):
    cv = table_canvas('#E8EBE3')
    wash(cv, rect(420, 330, 360, 230), '#B5653F', .75, 2)                   # drum body
    for k in range(6): wash(cv, rect(440 + k * 62, 330, 6, 230), '#8A4A2E', .55, 1)
    wash(cv, blob(600, 330, 180, 44, .02), '#F1E4C8', .9, 2, .6)             # drum skin
    for k in range(16):                                                       # rice grains jumping
        x = 600 + rng.uniform(-140, 140); y = 330 - rng.uniform(0, 120) * (1 if k % 3 else .2)
        wash(cv, blob(x, y, 7, 3.5, .05), '#FFFDF6', .95, .8, .4, opaque=True)
    wash(cv, blade(880, 330, 220, -160, 6), '#7A5A3C', .8, 1.2)              # a stick, mid-tap
    save(cv, path)

def pitch_glasses(path):
    cv = table_canvas('#E6ECEF')
    for k, level in enumerate([.85, .65, .45, .25]):                          # jal tarang: more water, lower note
        x = 300 + k * 170; top, h = 300, 220
        wash(cv, rect(x, top + h * (1 - level), 110, h * level), '#9DBFCC', .75, 2)
        wash(cv, rect(x, top, 110, h), '#DDE7EA', .35, 1.5, .9)
        wash(cv, blob(x + 55, top + h + 4, 60, 10, .05), '#B8A487', .4, 4)
    wash(cv, blade(1000, 280, 170, -120, 5), '#7A5A3C', .8, 1.2)              # a spoon to tap with
    wash(cv, blob(890, 330, 16, 12, .05), '#7A5A3C', .8, 1.2)
    save(cv, path)

def pitch_pipes(path):
    cv = table_canvas('#EEE8DE')
    for k, h in enumerate([340, 290, 245, 205, 170, 140]):                    # bamboo pipes: longer, lower
        x = 380 + k * 78; base = 520
        wash(cv, rect(x, base - h, 58, h), '#C7B57A', .85, 2, .5)
        for j in range(1, 3): wash(cv, rect(x, base - h * j / 3, 58, 5), '#9A8650', .6, 1)
        wash(cv, blob(x + 29, base - h + 4, 24, 8, .05), '#6E6038', .8, 1)
    wash(cv, rect(360, 420, 500, 16), '#8C6A44', .8, 1.5)                    # binding cord
    save(cv, path)

def pitch_waves(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), '#ECE9F0', .55, 40)
    rows = [(190, 26, 3, 'A soft low note'), (380, 80, 3, 'A loud low note'), (570, 26, 9, 'A soft high note')]
    for y, amp, cyc, _ in rows:
        wash(cv, rect(120, y - 1, 960, 2), '#C9C2CF', .6, 1, 0)
        wash(cv, wave(120, 1080, y, amp, cyc, 7, envelope=False), '#6A4E7F', .8, 1.2, .4)
    save(cv, path)

def pitch_set(dir):
    pitch_band(dir + '/pitch-band.jpg'); pitch_drum(dir + '/pitch-drum.jpg'); pitch_glasses(dir + '/pitch-glasses.jpg')
    pitch_pipes(dir + '/pitch-pipes.jpg'); pitch_waves(dir + '/pitch-waves.jpg')

def peepal(cv, x, y, s, angle, colour='#7C9456', veins=True):
    """A heart-shaped leaf with a long drip tip, lying at an angle; light veins painted over it."""
    def d(ctx):
        ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s)
        ctx.move_to(0, 0)
        ctx.curve_to(-60, -10, -120, 60, -90, 130); ctx.curve_to(-70, 180, -20, 200, 0, 280)
        ctx.curve_to(20, 200, 70, 180, 90, 130); ctx.curve_to(120, 60, 60, -10, 0, 0)
        ctx.close_path(); ctx.restore()
    wash(cv, d, colour, .85, 1.5, .5)
    wash(cv, leaf(x - math.sin(angle) * -0 , y, 40 * s, angle - math.pi / 2, .03), '#6E5A3A', .8, 1)      # stalk
    if veins:
        def vein(t0, t1, w):
            def d(ctx):
                ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s)
                ctx.move_to(*t0); ctx.line_to(*t1); ctx.set_line_width(w); ctx.stroke_preserve(); ctx.restore()
            return d
        wash(cv, vein((0, 5), (0, 270), 4), '#E6EBD2', .9, .8, 0, opaque=True)
        for k in range(6):
            yy = 30 + k * 34
            for side in (-1, 1): wash(cv, vein((0, yy), (side * (75 - k * 6), yy + 45), 2.2), '#E6EBD2', .8, .8, 0, opaque=True)

def leaves_shapes(path):
    cv = table_canvas('#EEF0E6')
    peepal(cv, 330, 300, .85, .25)
    for k in range(7): wash(cv, leaf(640, 260 + k * 40, 70, (-.5 if k % 2 else math.pi + .5), .28), '#8DA05E', .85, 1.2)   # neem-like leaflets
    wash(cv, blade(640, 560, 300, 0, 3), '#6E5A3A', .8, 1)
    wash(cv, leaf(820, 520, 300, -1.35, .22), '#9AAE6E', .85, 1.5)                    # a long parallel-veined leaf
    for (lx, ly) in [(1010, 430), (1060, 470), (990, 500)]: wash(cv, leaf(lx, ly, 55, -1.1 + rng.uniform(-.4, .4), .45), '#6F8A4C', .85, 1.2)   # small tulsi-like leaves
    save(cv, path)

def leaves_veins(path):
    cv = paper(); wash(cv, band(0, 0, 1, 0, H), '#E9EDE3', .6, 40)
    peepal(cv, 600, 140, 1.85, 0, '#86A05F')
    save(cv, path)

def leaves_parallel(path):
    cv = paper(); wash(cv, band(0, 0, 1, 0, H), '#EDEFE4', .6, 40)
    wash(cv, leaf(200, 380, 820, 0, .2), '#8FAA62', .85, 1.5)
    def strip(k, w):
        def d(ctx):
            # each vein follows the leaf's own outline, narrowing to the base and the tip
            pts = [(x, 380 + k * 19 * math.sin(math.pi * (x - 220) / 790) ** .8) for x in range(240, 1000, 10)]
            ctx.move_to(*pts[0])
            for pt in pts[1:]: ctx.line_to(*pt)
            ctx.set_line_width(w); ctx.stroke()   # stroke only: wash() fills whatever path is left
        return d
    for k in range(-5, 6): wash(cv, strip(k, 2 if k else 5), '#E4EAD0', .8, .6, 0, opaque=True)
    save(cv, path)

def leaves_light(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), '#E6ECE3', .6, 40)
    wash(cv, blob(1030, 120, 80, 80, .02), '#F3DFA9', .85, 12)
    wash(cv, blade(200, H + 20, H + 40, 500, 18), '#7A5A3C', .8, 1.5)               # a branch reaching up to the light
    for k in range(9):
        t = (k + 1) / 10; bx = 200 + 500 * t; by = H + 20 - (H + 40) * t
        wash(cv, leaf(bx, by, 110 + 30 * t, -.6 - rng.uniform(0, .5), .3), '#8DA05E' if t > .5 else '#5F7A44', .85, 1.2)
        wash(cv, leaf(bx, by, 90 + 30 * t, math.pi + .2 + rng.uniform(0, .5), .3), '#7C9456', .8, 1.2)
    save(cv, path)

def leaves_fallen(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), '#EFE9DC', .6, 40)
    wash(cv, band(420, 10, 2, .5, H), '#C9B48C', .6, 5)
    for k in range(14):
        c = rng.choice(['#D9A54A', '#C98242', '#B8763C', '#9C6B3A', '#C9B04E'])
        peepal(cv, rng.uniform(80, 1120), rng.uniform(430, 640), rng.uniform(.32, .5), rng.uniform(-2.5, 2.5), c, veins=k % 3 == 0)
    save(cv, path)

def leaves_set(dir):
    leaves_shapes(dir + '/leaf-shapes.jpg'); leaves_veins(dir + '/leaf-veins.jpg'); leaves_parallel(dir + '/leaf-parallel.jpg')
    leaves_light(dir + '/leaf-light.jpg'); leaves_fallen(dir + '/leaf-fallen.jpg')

# --- Bats (17 Dec 2026): at dusk, asleep, finding a moth by echo, and a fruit bat at a mango tree.
def dusk_canvas(top='#B9AEC9', low='#F0D3B8'):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), top, .55, 30)
    wash(cv, band(360, 20, 1.5, .4, H), low, .6, 60)
    return cv

def flying_bat(cv, x, y, s=1.0, angle=0.0, colour='#4C4357', skin='#75677F', ears=1.0, snout=0.0):
    """Front view: two scalloped wings held out by long finger bones, a furry body and ears."""
    def placed(draw):
        def d(ctx):
            ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s); draw(ctx); ctx.restore()
        return d
    for m in (-1, 1):
        def wing(ctx, m=m):
            ctx.move_to(m * 12, -14); ctx.curve_to(m * 40, -42, m * 70, -66, m * 92, -70)
            ctx.curve_to(m * 130, -62, m * 176, -30, m * 205, 18)
            ctx.curve_to(m * 180, 6, m * 160, 14, m * 148, 44)
            ctx.curve_to(m * 130, 18, m * 108, 20, m * 92, 54)
            ctx.curve_to(m * 74, 26, m * 48, 26, m * 14, 48); ctx.close_path()
        wash(cv, placed(wing), skin, .88, 1.6, .35)
        for tx, ty in ((205, 18), (148, 44), (92, 54)):
            def bone(ctx, m=m, tx=tx, ty=ty):
                ctx.move_to(m * 90, -72); ctx.line_to(m * tx, ty); ctx.line_to(m * 95, -66); ctx.close_path()
            wash(cv, placed(bone), colour, .8, .9, 0)
        def arm(ctx, m=m):
            ctx.move_to(m * 10, -16); ctx.line_to(m * 92, -74); ctx.line_to(m * 94, -66); ctx.line_to(m * 12, -4); ctx.close_path()
        wash(cv, placed(arm), colour, .85, 1, 0)
        def ear(ctx, m=m):
            ctx.move_to(m * 3, -44); ctx.line_to(m * 17, -44 - 34 * ears); ctx.line_to(m * 22, -38); ctx.close_path()
        wash(cv, placed(ear), colour, .9, 1)
    def body(ctx):
        ctx.save(); ctx.scale(.62, 1); ctx.arc(0, 12, 42, 0, 2 * math.pi); ctx.restore()
    def head(ctx): ctx.arc(0, -34, 22, 0, 2 * math.pi)
    wash(cv, placed(body), colour, .95, 1.4); wash(cv, placed(head), colour, .95, 1.2)
    if snout:
        def nose(ctx):
            ctx.save(); ctx.scale(.7, 1); ctx.arc(0, -22, 13, 0, 2 * math.pi); ctx.restore()
        wash(cv, placed(nose), '#A67C55', .9, 1, .2, opaque=True)
    for m in (-1, 1):
        def eye(ctx, m=m): ctx.arc(m * 9, -38, 3 + 2.2 * snout, 0, 2 * math.pi)
        wash(cv, placed(eye), '#F6E7BE', .95, .6, 0, opaque=True)
        def pupil(ctx, m=m): ctx.arc(m * 9, -38, 1.5 + 1.2 * snout, 0, 2 * math.pi)
        wash(cv, placed(pupil), '#2E2733', .95, .4, 0, opaque=True)

def far_bat(cv, x, y, s, angle=0.0):
    def d(ctx):
        ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s)
        ctx.move_to(0, -6)
        for m in (1,): ctx.curve_to(14, -22, 34, -22, 60, 2); ctx.curve_to(46, 0, 40, 4, 36, 12); ctx.curve_to(26, 4, 16, 6, 0, 16)
        ctx.curve_to(-16, 6, -26, 4, -36, 12); ctx.curve_to(-40, 4, -46, 0, -60, 2); ctx.curve_to(-34, -22, -14, -22, 0, -6)
        ctx.close_path(); ctx.restore()
    wash(cv, d, '#4C4357', .85, 1, .1)

def bats_dusk(path):
    cv = dusk_canvas()
    wash(cv, blob(905, 190, 74, 74, .01), '#FBF1CF', .95, 4, .1, opaque=True)
    wash(cv, band(540, 30, 1.8, .9, H), '#8D8CA0', .55, 6)
    wash(cv, band(620, 18, 2.9, .2, H), '#5F6A55', .65, 4)
    wash(cv, rect(142, 330, 34, 330), '#57483F', .8, 2)
    for bx, by, r in ((160, 250, 130), (60, 320, 95), (270, 320, 100), (170, 170, 85)): wash(cv, blob(bx, by, r, r * .72, .25), '#556148', .62, 4)
    flying_bat(cv, 590, 330, 1.15, -.1)
    for bx, by, s, a in ((380, 180, .8, .2), (960, 440, .75, -.2), (860, 380, .5, .1), (1030, 320, .6, .15), (470, 110, .5, -.15), (720, 120, .55, .1)): far_bat(cv, bx, by, s, a)
    save(cv, path)

def sleeping_bat(cv, x, y, s, lean=0.0):
    def placed(draw):
        def d(ctx):
            ctx.save(); ctx.translate(x, y); ctx.rotate(lean); ctx.scale(s, s); draw(ctx); ctx.restore()
        return d
    for m in (-1, 1):
        def foot(ctx, m=m): ctx.rectangle(m * 9 - 2.5, -6, 5, 30)
        wash(cv, placed(foot), '#4C4357', .9, .8, 0)
    def fur(ctx):
        ctx.save(); ctx.scale(.55, 1); ctx.arc(0, 92, 68, 0, 2 * math.pi); ctx.restore()
    wash(cv, placed(fur), '#A06E48', .9, 1.5)
    for m in (-1, 1):
        def fold(ctx, m=m):
            ctx.move_to(m * 4, 24); ctx.curve_to(m * 52, 34, m * 50, 120, m * 2, 168); ctx.curve_to(m * 22, 110, m * 14, 60, m * 4, 24); ctx.close_path()
        wash(cv, placed(fold), '#5B4F63', .9, 1.4)
        def ear(ctx, m=m): ctx.move_to(m * 6, 186); ctx.line_to(m * 19, 206); ctx.line_to(m * 20, 180); ctx.close_path()
        wash(cv, placed(ear), '#4C4357', .9, .9)
    def head(ctx): ctx.arc(0, 172, 21, 0, 2 * math.pi)
    wash(cv, placed(head), '#8A5C3B', .95, 1.2)
    for m in (-1, 1):
        def lid(ctx, m=m): ctx.rectangle(m * 9 - 5, 173, 10, 2.4)
        wash(cv, placed(lid), '#2E2733', .9, .5, 0)

def bats_asleep(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), '#E9EBD9', .8, 30)
    wash(cv, blob(930, 560, 240, 180, .1), '#F3DFA9', .55, 60)
    for k in range(26): wash(cv, leaf(rng.uniform(0, W), rng.uniform(-10, 150), rng.uniform(60, 110), rng.uniform(.2, 2.8), .34), rng.choice(['#7C8C5A', '#9AA86F', '#8FA376']), .6, 1.6)
    def branch(ctx):
        ctx.move_to(0, 150); ctx.curve_to(350, 190, 800, 130, W, 185); ctx.line_to(W, 214); ctx.curve_to(800, 166, 350, 226, 0, 196); ctx.close_path()
    wash(cv, branch, '#7A6450', .85, 2)
    for x, y, s, a in ((210, 196, 1.45, .03), (430, 194, 1.25, -.05), (640, 176, 1.6, .02), (860, 170, 1.2, .06), (1040, 182, 1.4, -.03)): sleeping_bat(cv, x, y, s, a)
    save(cv, path)

def arc_line(cx, cy, r, a0, a1, width=5):
    def d(ctx):
        ctx.arc(cx, cy, r + width / 2, a0, a1); ctx.arc_negative(cx, cy, r - width / 2, a1, a0); ctx.close_path()
    return d

def bats_echo(path):
    cv = dusk_canvas('#8F8BB0', '#B7AFCB')
    wash(cv, band(640, 16, 2.6, .5, H), '#56604F', .65, 5)
    flying_bat(cv, 330, 350, 1.25, .12, ears=1.25)
    for k in range(5): wash(cv, arc_line(330, 320, 260 + k * 78, -.34, .30, 7), '#FBF3DA', .92, 1.4, 0, opaque=True)      # the call going out
    for k in range(4): wash(cv, arc_line(985, 330, 92 + k * 62, math.pi - .42, math.pi + .42, 5), '#F0B98C', .95, 1.2, 0, opaque=True)   # the echo coming back
    for a, l in ((-.75, 62), (.55, 48)):
        wash(cv, leaf(985, 330, l, a, .5), '#F3E6CF', .95, 1.2, .3, opaque=True); wash(cv, leaf(985, 330, l, math.pi - a, .5), '#F3E6CF', .95, 1.2, .3, opaque=True)
    wash(cv, blob(985, 338, 8, 26, .03), '#6B5444', .95, 1, .2, opaque=True)
    save(cv, path)

def bats_fruit(path):
    cv = dusk_canvas('#C3B7CF', '#F3DCBF')
    for k in range(20): wash(cv, leaf(rng.uniform(740, 1180), rng.uniform(40, 420), rng.uniform(100, 160), rng.uniform(.6, 2.4), .2), rng.choice(['#6F7F4E', '#7C8C5A', '#8C9A63']), .65, 1.6)
    for x, y in ((820, 440), (930, 510), (1060, 430)):
        wash(cv, rect(x - 2, y - 120, 4, 80), '#6F7F4E', .8, 1)
        wash(cv, blob(x, y, 42, 54, .05), '#F2C46B', .95, 2, .35, opaque=True); wash(cv, blob(x + 12, y - 16, 20, 24, .1), '#E2875A', .5, 6, 0)
    flying_bat(cv, 410, 370, 1.65, -.06, colour='#6E4A35', skin='#5B4F5E', ears=.55, snout=1)
    save(cv, path)

def bats_set(dir):
    for name, fn in (('bats-dusk', bats_dusk), ('bats-asleep', bats_asleep), ('bats-echo', bats_echo), ('bats-fruit', bats_fruit)): fn(f'{dir}/{name}.jpg')

if __name__ == "__main__" and sys.argv[1] == "bats":
    bats_set(sys.argv[2]); sys.exit()
# --- The round Earth (17 Dec 2026): from space, a boat going over the curve, the shadow on the Moon, and Aryabhata's kadamba flower.
def disc(cx, cy, r):
    def d(ctx): ctx.arc(cx, cy, r, 0, 2 * math.pi)
    return d

def clipped(draw, cx, cy, r):
    def d(ctx): ctx.arc(cx, cy, r, 0, 2 * math.pi); ctx.clip(); draw(ctx)
    return d

def poly(points):
    def d(ctx):
        n = len(points); mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        ctx.move_to(*mid(points[-1], points[0]))
        for i, p in enumerate(points):
            q = mid(p, points[(i + 1) % n]); x0, y0 = ctx.get_current_point()
            ctx.curve_to(x0 + (p[0] - x0) * 2 / 3, y0 + (p[1] - y0) * 2 / 3, q[0] + (p[0] - q[0]) * 2 / 3, q[1] + (p[1] - q[1]) * 2 / 3, *q)
        ctx.close_path()
    return d

def night_canvas(colour='#4B4868'):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), colour, .92, 20, .1)
    for k in range(70): wash(cv, disc(rng.uniform(0, W), rng.uniform(0, H), rng.uniform(1.2, 3.2)), '#FBF1CF', .9, .7, 0, opaque=True)
    return cv

def globe(cv, cx, cy, r, shade=True):
    """The Earth turned towards Africa, Arabia and India; the land is a soft, simplified wash, not a map."""
    P = lambda pts: [(cx + x * r, cy + y * r) for x, y in pts]
    wash(cv, disc(cx, cy, r), '#8FB4C6', .98, 2.5, .3, opaque=True)
    africa = P([(-.72, -.36), (-.42, -.46), (-.16, -.38), (-.04, -.14), (.1, -.06), (-.06, .16), (-.12, .42), (-.28, .62), (-.38, .4), (-.42, .12), (-.7, .04), (-.82, -.14)])
    asia = P([(-.2, -.58), (.06, -.84), (.4, -.8), (.78, -.5), (.86, -.2), (.7, -.12), (.62, -.2), (.5, -.24), (.4, .12), (.3, -.18), (.14, -.24), (.04, -.14), (-.1, -.36)])
    europe = P([(-.56, -.62), (-.3, -.86), (0, -.88), (-.1, -.6), (-.36, -.52)])
    madagascar = P([(.02, .3), (.08, .34), (.04, .5), (-.02, .48)])
    for land in (africa, asia, europe, madagascar): wash(cv, clipped(poly(land), cx, cy, r), '#8DA06B', .95, 2, .3, opaque=True)
    wash(cv, clipped(poly(P([(-.7, -.3), (-.3, -.4), (-.1, -.3), (-.3, -.2)])), cx, cy, r), '#D8BE86', .8, 6, 0, opaque=True)
    wash(cv, clipped(lambda c: blob(cx, cy + r * .98, r * .5, r * .12, .1)(c), cx, cy, r), '#FBFAF4', .95, 3, 0, opaque=True)
    for x, y, a, b in ((-.3, -.1, .3, .05), (.35, .35, .34, .06), (-.2, .72, .36, .06), (.2, -.62, .26, .04), (.6, .1, .2, .04)):
        wash(cv, clipped(blob(cx + x * r, cy + y * r, a * r, b * r, .3), cx, cy, r), '#FBFAF4', .75, 5, 0, opaque=True)
    if shade:
        def side(ctx): ctx.arc(cx, cy, r, 0, 2 * math.pi); ctx.arc_negative(cx - r * .32, cy - r * .1, r * 1.06, 2 * math.pi, 0); ctx.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        wash(cv, clipped(side, cx, cy, r), '#4F5F7C', .45, r * .05, 0)

def earth_space(path):
    cv = night_canvas()
    wash(cv, disc(600, 380, 318), '#B9D2DE', .35, 22, 0, opaque=True)
    globe(cv, 600, 380, 290)
    wash(cv, disc(1060, 150, 40), '#EDE6D2', .95, 2, .3, opaque=True)
    save(cv, path)

def boat(cv, x, y, s, sink):
    """A wooden sailing boat; `sink` is how much of it the curve of the sea already hides."""
    def placed(draw):
        def d(ctx): ctx.rectangle(0, 0, W, y); ctx.clip(); ctx.translate(x, y + sink); ctx.scale(s, s); draw(ctx)
        return d
    def hull(ctx): ctx.move_to(-70, -34); ctx.curve_to(-40, -20, 40, -20, 76, -42); ctx.curve_to(60, 0, 40, 6, -40, 6); ctx.curve_to(-58, 0, -66, -16, -70, -34); ctx.close_path()
    def mast(ctx): ctx.rectangle(-3, -190, 6, 165)
    def sail(ctx): ctx.move_to(6, -186); ctx.curve_to(70, -140, 84, -90, 80, -46); ctx.line_to(6, -46); ctx.close_path()
    def jib(ctx): ctx.move_to(-6, -170); ctx.curve_to(-30, -120, -50, -80, -58, -46); ctx.line_to(-6, -46); ctx.close_path()
    wash(cv, placed(hull), '#7A5A3C', .95, 1.3, .3, opaque=True); wash(cv, placed(mast), '#57483F', .95, .9, 0, opaque=True)
    wash(cv, placed(sail), '#E2A15E', .95, 1.3, .3, opaque=True); wash(cv, placed(jib), '#F0D3A0', .95, 1.3, .3, opaque=True)

def earth_ship(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), '#DDE8EC', .75, 30); wash(cv, blob(260, 170, 230, 60, .3), '#EFE3EC', .5, 34)
    wash(cv, disc(980, 130, 52), '#F3DFA9', .9, 8)
    sea = lambda x: 470 + (x - 250) ** 2 / 5200                                   # the sea curves away to the right (much exaggerated)
    def water(ctx):
        ctx.move_to(0, H); ctx.line_to(0, sea(250))
        ctx.line_to(250, sea(250))
        for x in range(250, W + 20, 10): ctx.line_to(x, sea(x))
        ctx.line_to(W, H); ctx.close_path()
    for x, s, sink in ((1010, .62, 74), (790, .78, 40), (520, .95, 0)): boat(cv, x, sea(x) + 4, s, sink)
    wash(cv, water, '#7FA6B4', .97, 2.5, .3, opaque=True)
    for k in range(16):
        x = rng.uniform(40, 1000); wash(cv, blob(x, sea(max(x, 250)) + rng.uniform(40, 220), rng.uniform(40, 110), 3, .05), '#E4EEF0', .7, 1.5, 0, opaque=True)
    def shore(ctx): ctx.move_to(0, H); ctx.line_to(0, 560); ctx.curve_to(120, 560, 220, 620, 300, H); ctx.close_path()
    wash(cv, shore, '#E0C896', .97, 3, .3, opaque=True)
    save(cv, path)

def earth_eclipse(path):
    cv = night_canvas('#45425F')
    for x, shadow in ((250, 345), (600, 262), (950, -335)):                        # the curved edge arrives, covers, and leaves
        wash(cv, disc(x, 375, 134), '#F3EBD2', .97, 2.2, .3, opaque=True)
        for a, b, r in ((-46, -40, 30), (34, -62, 20), (10, 34, 38), (-58, 48, 18), (62, 30, 16)): wash(cv, clipped(blob(x + a, 375 + b, r, r * .85, .2), x, 375, 134), '#CFC4A6', .5, 5, 0)
        wash(cv, clipped(disc(x + shadow, 395, 350), x, 375, 134), '#7C4E48', .93, 5, 0, opaque=True)
    save(cv, path)

def little_tree(cv, cx, cy, r, a, s=1.0):
    ux, uy = math.cos(a), math.sin(a)
    def trunk(ctx): ctx.save(); ctx.translate(cx + ux * r, cy + uy * r); ctx.rotate(a + math.pi / 2); ctx.rectangle(-3 * s, -34 * s, 6 * s, 38 * s); ctx.restore()
    wash(cv, trunk, '#7A5A3C', .95, 1, 0, opaque=True)
    wash(cv, blob(cx + ux * (r + 46 * s), cy + uy * (r + 46 * s), 24 * s, 24 * s, .2), '#7C9456', .95, 1.5, .3, opaque=True)

def little_person(cv, cx, cy, r, a, colour, s=1.0):
    def placed(draw):
        def d(ctx): ctx.save(); ctx.translate(cx + math.cos(a) * r, cy + math.sin(a) * r); ctx.rotate(a + math.pi / 2); ctx.scale(s, s); draw(ctx); ctx.restore()
        return d
    def robe(ctx): ctx.move_to(-7, -36); ctx.line_to(7, -36); ctx.line_to(14, 2); ctx.line_to(-14, 2); ctx.close_path()
    def arms(ctx): ctx.move_to(-22, -44); ctx.line_to(0, -32); ctx.line_to(22, -44); ctx.line_to(22, -39); ctx.line_to(0, -25); ctx.line_to(-22, -39); ctx.close_path()
    def head(ctx): ctx.arc(0, -47, 8.5, 0, 2 * math.pi)
    def hair(ctx): ctx.arc(0, -49, 9, math.pi, 2 * math.pi); ctx.close_path()
    wash(cv, placed(arms), '#9C6B48', .95, .8, 0, opaque=True); wash(cv, placed(robe), colour, .95, 1, .2, opaque=True)
    wash(cv, placed(head), '#9C6B48', .95, .8, 0, opaque=True); wash(cv, placed(hair), '#3B3038', .95, .7, 0, opaque=True)

def earth_kadamba(path):
    cv = paper()
    wash(cv, band(0, 0, 1, 0, H), '#EFE9DC', .6, 40); wash(cv, blob(880, 380, 330, 300, .05), '#E3EAF0', .6, 50)
    cx, cy, r = 300, 350, 118                                                       # the kadamba: a golden ball covered in blossom
    wash(cv, blade(cx, H + 20, 320, 0, 9), '#6F7F4E', .85, 1.5)
    wash(cv, leaf(cx, 620, 210, -2.6, .3), '#7C9456', .8, 1.6); wash(cv, leaf(cx, 650, 220, -.5, .3), '#8DA05E', .8, 1.6)
    for k in range(64):
        a = 2 * math.pi * k / 64
        def stalk(ctx, a=a): ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.rectangle(r - 8, -1.6, 62, 3.2); ctx.restore()
        wash(cv, stalk, '#F2DFA6', .95, .7, 0, opaque=True)
        wash(cv, disc(cx + math.cos(a) * (r + 58), cy + math.sin(a) * (r + 58), 5.5), '#FBF6E6', .98, .8, .4, opaque=True)
    wash(cv, disc(cx, cy, r), '#E5A440', .97, 2, .3, opaque=True)
    for k in range(120):
        a = k * 2.39996; d = r * .95 * math.sqrt(k / 120); wash(cv, disc(cx + math.cos(a) * d, cy + math.sin(a) * d, 4.5), '#F6D88C', .9, .9, .2, opaque=True)
    ex, ey, er = 860, 375, 205                                                      # the Earth, with living things all around it
    for k, a in enumerate([-math.pi / 2 + 2 * math.pi * i / 10 for i in range(10)]):
        if k % 2 == 0: little_person(cv, ex, ey, er - 2, a, ('#A0567A', '#C77A3F', '#4F7C8A', '#6A4E7F', '#8C6B2F')[k // 2], 1.35)
        else: little_tree(cv, ex, ey, er - 2, a, 1.35)
    globe(cv, ex, ey, er, shade=False)
    save(cv, path)

def earth_set(dir):
    for name, fn in (('earth-space', earth_space), ('earth-ship', earth_ship), ('earth-eclipse', earth_eclipse), ('earth-kadamba', earth_kadamba)): fn(f'{dir}/{name}.jpg')

if __name__ == "__main__" and sys.argv[1] == "earth":
    earth_set(sys.argv[2]); sys.exit()
if __name__ == "__main__" and sys.argv[1] == "leaves":
    leaves_set(sys.argv[2]); sys.exit()
if __name__ == "__main__" and sys.argv[1] == "pitch":
    pitch_set(sys.argv[2]); sys.exit()
if __name__ == "__main__" and sys.argv[1] == "seed":
    seed_set(sys.argv[2]); sys.exit()
if __name__ == "__main__" and sys.argv[1] == "moon":
    moon_set(sys.argv[2]); sys.exit()
if __name__ == "__main__" and sys.argv[1] == "stages":
    stages(sys.argv[2]); sys.exit()
if __name__ == "__main__":
    pond(sys.argv[1]); meadow(sys.argv[2])


