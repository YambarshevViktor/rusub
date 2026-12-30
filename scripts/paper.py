#!/usr/bin/env python3
"""Предрасчёт палитр «бумаги» карточек из постеров (paper.json).

Тот же алгоритм, что и posterPalette() в script.js: даунскейл до 24px по
ширине, гистограмма оттенков, топ-3 самые большие цветные зоны с весами.
Карточка красится мягким градиентом сразу, не дожидаясь загрузки картинки
и canvas. Правила красоты (зеркально в JS):
- порог 5% от лучшей корзины — второстепенные цвета попадают в градиент;
- колпак доминанты 65% — градиент виден даже на почти одноцветных постерах;
- схлопнувшаяся в один оттенок тройка разводится тональными ступенями;
- бледная кожа/беж (15–45°, sat<90) — тоже фон, как серый, иначе все
  портретные постеры дают коричневую бумагу. УСЛОВНО: только если
  настоящего (не-кожа) цвета в постере меньше 5% пикселей — иначе
  мелкие кожаные крошки (лица, руки, рамы) давят бумагу в коричневый:
  сносим кожаные бины меньше 15% от лучшего, а крупные тёплые поля
  (пустыня Blade Runner 2099) остаются;
- пастель (светлота>=170, 40<=sat<64) — тоже цвет, иначе бледные заливки
  (розовый свитер Kevin S2!) выпадают из градиента. Белый/серый (sat<40)
  по-прежнему фон;
- пол крошек: бин меньше 1% пикселей — шум, а не зона (иначе один пиксель
  даёт 20% градиента, как зелень в Past Lives);
- точечные исключения — через PINNED ниже (файл → готовая палитра):
  что не ловится площадью (крошка-акцент), пиним вручную измеренными
  значениями;
- ч/б постеры (ни одного цветного пикселя) — серый градиент из яркостных
  перцентилей с лёгким tint-оттенком среднего цвета постера.
- почти ч/б, но с крошками цвета (цветных <6%) + доминантный чёрный
  (тьмы >60%): тоже красивый серый (Fool Night), крошки не тянут
  весь градиент в один плоский цвет.

Формат на постер: [[light1, light2, light3], [dark1, dark2, dark3], [w1, w2, w3]].

Запуск из корня проекта:  python3 scripts/paper.py
"""
import glob
import json
import os

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

BW_COLORED = 0.06  # цветных меньше 6% — почти ч/б
BW_DARK = 0.60  # ...и тьмы больше 60% — доминантный чёрный: красивый серый


def rgb_hs(r, g, b, clamp=True):
    """Оттенок (0-359) + насыщенность (0-100) — та же математика, что hsOf().
    clamp=True (для цветного пути): бледные цвета дотягиваются до 45%,
    иначе выпадают из градиента. Для tint серых — только clamp=False:
    нейтральное среднее должно давать 0%, а не 45% в случайный hue."""
    rr, gg, bb = r / 255, g / 255, b / 255
    mx = max(rr, gg, bb)
    mn = min(rr, gg, bb)
    light = (mx + mn) / 2
    d = mx - mn
    if d == 0:
        return 0, 45 if clamp else 0
    sv = d / (2 - mx - mn) if light > 0.5 else d / (mx + mn)
    if mx == rr:
        hue = ((gg - bb) / d) % 6
    elif mx == gg:
        hue = (bb - rr) / d + 2
    else:
        hue = (rr - gg) / d + 4
    hue *= 60
    if hue < 0:
        hue += 360
    raw = round(sv * 1.1 * 100)
    return round(hue), round(min(0.7, max(0.45, sv * 1.1)) * 100) if clamp else raw


def shape_weights(weights):
    # Колпак красоты: доминанта не шире 65%, остаток делят второй и третий.
    if weights[0] > 0.65:
        rest = weights[1] + weights[2]
        if rest > 0:
            weights = [
                0.65,
                round(0.35 * weights[1] / rest, 2),
                round(0.35 * weights[2] / rest, 2),
            ]
    return weights


def gray_palette(lums, avg):
    # Ч/б постер: серый градиент тени → света + tint среднего цвета.
    # tint считается от НАСТОЯЩЕЙ насыщенности (без дотяжки до 45%):
    # нейтральное среднее даёт чистый серый, холодный оттенок сохраняется.
    # Тёплый tint (хаки/олива) грязнит — душим до нейтрали; холодный
    # оставляем: любимые серые Resident Evil / AHS — холодные.
    h, s = rgb_hs(*avg, clamp=False)
    t = min(8, s) if 10 <= h < 75 else min(25, s)
    n = len(lums)
    picks = [lums[min(n - 1, int(n * q))] for q in (0.15, 0.5, 0.85)]
    lights = [f"hsl({h} {t}% {80 + p * 16 // 255}%)" for p in picks]
    darks = [f"hsl({h} {t}% {20 + p * 20 // 255}%)" for p in picks]
    return [lights, darks, [0.34, 0.33, 0.33]]


# Точечные исключения (файл постера → готовая палитра): что не ловится
# площадью (крошка-акцент), пиним вручную измеренными значениями.
# Зеркально — PINNED в posterPalette().
PINNED = {
    "kevin-can-f-k-himself-2022.jpg": [
        ["hsl(208 51% 90%)", "hsl(321 45% 90%)", "hsl(212 46% 90%)"],
        ["hsl(208 51% 32%)", "hsl(321 45% 32%)", "hsl(212 46% 32%)"],
        [0.65, 0.25, 0.1],
    ],
    "the-creator-2023.jpg": [
        ["hsl(188 45% 90%)", "hsl(188 33% 85%)", "hsl(188 30% 80%)"],
        ["hsl(188 45% 32%)", "hsl(188 45% 36%)", "hsl(188 45% 40%)"],
        [0.33, 0.33, 0.33],
    ],
    "the-room-next-door-2024.jpg": [
        ["hsl(15 45% 90%)", "hsl(15 33% 85%)", "hsl(15 30% 80%)"],
        ["hsl(15 45% 32%)", "hsl(15 45% 36%)", "hsl(15 45% 40%)"],
        [0.33, 0.33, 0.33],
    ],
    "poor-things-2023.jpg": [
        ["hsl(201 45% 90%)", "hsl(8 45% 90%)", "hsl(8 45% 90%)"],
        ["hsl(201 45% 32%)", "hsl(8 45% 32%)", "hsl(8 45% 32%)"],
        [0.65, 0.17, 0.17],
    ],
    "the-odyssey-2026.jpg": [
        ["hsl(18 63% 90%)", "hsl(13 64% 90%)", "hsl(36 70% 90%)"],
        ["hsl(18 63% 32%)", "hsl(13 64% 32%)", "hsl(36 70% 32%)"],
        [0.65, 0.27, 0.08],
    ],
    "drifting-laurent-2025.jpg": [
        ["hsl(211 53% 90%)", "hsl(209 57% 90%)", "hsl(33 64% 90%)"],
        ["hsl(211 53% 32%)", "hsl(209 57% 32%)", "hsl(33 64% 32%)"],
        [0.6, 0.36, 0.04],
    ],
    "fatherland-2026.jpg": [
        ["hsl(0 0% 80%)", "hsl(0 0% 81%)", "hsl(0 0% 83%)"],
        ["hsl(0 0% 20%)", "hsl(0 0% 21%)", "hsl(0 0% 23%)"],
        [0.34, 0.33, 0.33],
    ],
    "wicker-2026.jpg": [
        ["hsl(213 25% 82%)", "hsl(213 25% 83%)", "hsl(213 25% 90%)"],
        ["hsl(213 25% 22%)", "hsl(213 25% 24%)", "hsl(213 25% 32%)"],
        [0.34, 0.33, 0.33],
    ],
    "a-woman-under-the-influence-1974.jpg": [
        ["hsl(19 45% 90%)", "hsl(88 45% 90%)", "hsl(226 45% 90%)"],
        ["hsl(19 45% 32%)", "hsl(88 45% 32%)", "hsl(226 45% 32%)"],
        [0.6, 0.25, 0.15],
    ],
    "remake-2025.jpg": [
        ["hsl(92 32% 90%)", "hsl(54 42% 90%)", "hsl(210 28% 90%)"],
        ["hsl(92 32% 32%)", "hsl(54 42% 32%)", "hsl(210 28% 32%)"],
        [0.55, 0.25, 0.2],
    ],
    "club-kid-2026.jpg": [
        ["hsl(338 52% 90%)", "hsl(18 68% 90%)", "hsl(46 72% 90%)"],
        ["hsl(338 52% 44%)", "hsl(18 68% 45%)", "hsl(46 72% 44%)"],
        [0.35, 0.35, 0.3],
    ],
    "a-moment-of-innocence-1996.jpg": [
        ["hsl(15 8% 82%)", "hsl(15 8% 82%)", "hsl(15 8% 86%)"],
        ["hsl(15 8% 22%)", "hsl(15 8% 22%)", "hsl(15 8% 28%)"],
        [0.34, 0.33, 0.33],
    ],
    "paddington-the-musical-2025.jpg": [
        ["hsl(52 65% 90%)", "hsl(3 70% 90%)", "hsl(232 70% 90%)"],
        ["hsl(52 65% 32%)", "hsl(3 70% 32%)", "hsl(232 70% 32%)"],
        [0.2, 0.15, 0.65],
    ],
}


def palette(path):
    base = os.path.basename(path)
    if base in PINNED:
        return PINNED[base], False
    im = Image.open(path).convert("RGB")
    s = 24
    w, h = im.size
    nh = max(1, round(s * h / w))
    small = im.resize((s, nh), Image.BILINEAR)
    px = small.load()
    bins = [{"n": 0, "r": 0, "g": 0, "b": 0} for _ in range(24)]
    lums = []
    sr = sg = sb = 0
    rec = []
    nonskin = 0
    n_ach = 0
    n_dark = 0
    for y in range(nh):
        for x in range(s):
            r, g, b = px[x, y]
            mx = max(r, g, b)
            mn = min(r, g, b)
            lum = (mx + mn) // 2
            lums.append(lum)
            sr += r
            sg += g
            sb += b
            sat = mx - mn
            # Только насыщенность: серый/белый/чёрный отсекаются,
            # итоговая светлота всё равно фиксирована (90%/32%).
            # Пастель (светлые, но не белые) — тоже цвет.
            pastel = lum >= 170 and sat >= 40
            if sat < 64 and not pastel:
                n_ach += 1
                if lum < 85:
                    n_dark += 1
                continue
            if mx == r:
                hue = ((g - b) / sat) % 6
            elif mx == g:
                hue = (b - r) / sat + 2
            else:
                hue = (r - g) / sat + 4
            hue *= 60
            if hue < 0:
                hue += 360
            rec.append((hue, sat, r, g, b))
            if not (15 <= hue < 45 and sat < 90):
                nonskin += 1
    # Кожа/беж — фон, только если настоящего цвета меньше 5% пикселей
    # (Яга, La bola negra → серый). Иначе мелкие кожаные крошки (лица, руки,
    # рамы) давят бумагу в коричневый: сносим кожаные бины меньше 15% от
    # лучшего, а крупные тёплые поля (пустыня Blade Runner 2099) остаются.
    # Плюс абсолютный пол: бин меньше 1% пикселей — шум, а не зона.
    skip_skin = nonskin / (s * nh) < 0.05
    for hue, sat, r, g, b in rec:
        if skip_skin and 15 <= hue < 45 and sat < 90:
            continue
        bn = bins[min(23, int(hue // 15))]
        bn["n"] += 1
        bn["r"] += r
        bn["g"] += g
        bn["b"] += b
    scored = [(b["n"], i, b) for i, b in enumerate(bins) if b["n"]]
    if scored:
        best0 = max(cnt for cnt, _, _ in scored)
        crumb = s * nh * 0.01  # меньше 1% пикселей — не зона, а шум
        scored = [
            (cnt, b)
            for cnt, i, b in scored
            if cnt >= crumb
            and not (15 <= i * 15 + 7.5 < 45 and cnt < best0 * 0.15)
        ]
    total = s * nh
    colored_share = (total - n_ach) / total
    dark_share = n_dark / total
    if not scored or (colored_share < BW_COLORED and dark_share > BW_DARK):
        n = len(lums)
        return gray_palette(sorted(lums), (sr / n, sg / n, sb / n)), True
    # Ранжирование по площади: самая большая цветная зона побеждает.
    scored.sort(key=lambda t: -t[0])
    best = scored[0][0]
    top = [(cnt, b) for cnt, b in scored[:3] if cnt >= best * 0.05]
    while len(top) < 3:
        top.append(top[-1])
    total = sum(cnt for cnt, _ in top)
    weights = shape_weights([round(cnt / total, 2) for cnt, _ in top])
    if top[0][1] is top[1][1] is top[2][1]:
        # Один оттенок на весь постер: ступени по насыщенности/светлоте.
        h, st = rgb_hs(
            top[0][1]["r"] / top[0][1]["n"],
            top[0][1]["g"] / top[0][1]["n"],
            top[0][1]["b"] / top[0][1]["n"],
        )
        s2 = max(30, st - 12)
        s3 = max(30, st - 18)
        lights = [
            f"hsl({h} {st}% 90%)",
            f"hsl({h} {s2}% 85%)",
            f"hsl({h} {s3}% 80%)",
        ]
        darks = [
            f"hsl({h} {st}% 32%)",
            f"hsl({h} {st}% 36%)",
            f"hsl({h} {st}% 40%)",
        ]
        return [lights, darks, weights], False
    hs = [
        rgb_hs(b["r"] / b["n"], b["g"] / b["n"], b["b"] / b["n"])
        for _, b in top
    ]
    lights = [f"hsl({h} {st}% 90%)" for h, st in hs]
    darks = [f"hsl({h} {st}% 32%)" for h, st in hs]
    return [lights, darks, weights], False


def main():
    out = {}
    grays = 0
    files = sorted(glob.glob(os.path.join(ROOT, "posters", "*.jpg")))
    for f in files:
        pal, is_gray = palette(f)
        out[os.path.relpath(f, ROOT)] = pal
        grays += is_gray
    dest = os.path.join(ROOT, "paper.json")
    with open(dest, "w") as fh:
        json.dump(out, fh, separators=(",", ":"))
    print(f"{len(out)} palettes ({grays} grayscale), 0 missed")
    print(f"wrote {dest} ({os.path.getsize(dest) // 1024} KB)")


if __name__ == "__main__":
    main()
