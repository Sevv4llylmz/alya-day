"""Cut the picture sheets in ../alya_gunu_gorselleri into single sprites and make the backgrounds.

  python tools/prepare_assets.py   ->  public/assets/{folders}, public/assets/bg, src/sprites.json
The pictures of Alya's Town (feelings, pronoun scenes, teacher, cat) were copied over once and are kept.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT.parent / 'alya_gunu_gorselleri'
OUT = ROOT / 'public' / 'assets'
MAXH = 640

# sheet -> (folder, names in reading order, columns, rows: a number = equal grid cells, None = split by pieces)
SHEETS = {
    'yemekler': ('food', ['banana', 'cake', 'sandwich', 'apple', 'pizza', 'sausage', 'chicken', 'steak', 'peas', 'carrots'], 5, 2),
    'icecek-nesne': ('obj', ['milk', 'juice', 'cheese', 'orange', 'orange-ball', 'glasses', 'two-glasses', 'ring'], 4, 2),
    'mutfak-esya': ('kit', ['fridge', 'lunchbox', 'tray', 'plate', 'table', 'cupboard'], 3, 2),
    'alya-yemek': ('alya', ['tray', 'got', 'havent', 'my-glasses', 'milk', 'please'], 3, None),
    'mia-leo-yemek': ('friend', ['mia-apple', 'mia-banana', 'leo-sandwich', 'leo-pizza'], 4, None),
    'teacher-asci': ('cook', ['pizza', 'sorry', 'here', 'think'], 4, None),
    'alya-sinif': ('class', ['sit', 'stand', 'quiet', 'open', 'write', 'hands', 'board', 'tidy', 'listen'], 3, None),
    'alya-saglik': ('health', ['ill', 'better', 'ok', 'play'], 2, None),
    'alya-gunluk': ('diary', ['write', 'think', 'hug', 'show'], 2, None),
    'alya-jimnastik-kiyafet': ('gym', ['stand', 'side', 'v'], 3, None),
    'alya-jimnastik': ('gym', ['beam', 'cartwheel', 'star', 'ribbon', 'hoop', 'rings'], 3, None),
    'alya-hareket': ('move', ['jump', 'turn', 'toes', 'one-leg', 'arms-up', 'right', 'sit', 'run'], 4, None),
    'alya-madalya': ('gym', ['podium', 'medal', 'bow'], 3, None),
    'jimnastik-alet': ('gear', ['beam', 'trampoline', 'rings', 'mat', 'podium', 'medal'], 3, 2),
    'ders-simgeleri': ('subject', ['maths', 'english', 'turkish', 'life'], 4, 1),
    'alya-aktivite': ('after', ['tennis', 'volleyball', 'read', 'draw', 'tv', 'dinner'], 3, None),
    'teacher-koc': ('coach', ['go', 'clap', 'arms-up', 'card'], 4, None),
    # the final competition: 3 judges x 3 faces (rows = judge, columns = calm, happy, sad) and Alya's new poses
    'juri': ('judge', [f'{j}-{m}' for j in 'abc' for m in ('calm', 'happy', 'sad')], 3, 3),
    'alya-yarisma': ('comp', ['oops', 'sad', 'yay'], 3, None),
}
HAZE = {'alya-jimnastik-kiyafet'}
BGS = ['harita', 'kafe', 'mutfak', 'sinif', 'soru-sokagi', 'dedektif', 'gunluk-oda', 'spor-salonu', 'yarisma-salonu']
SIZES = ROOT / 'src' / 'sprites.json'
sizes = json.loads(SIZES.read_text()) if SIZES.exists() else {}


def find(name):
    for ext in ('webp', 'png', 'jpg', 'jpeg'):
        p = SRC / f'{name}.{ext}'
        if p.exists():
            return p
    return None


def save(img, folder, name):
    img = img.crop(img.getbbox())
    if img.height > MAXH:
        img = img.resize((round(img.width * MAXH / img.height), MAXH), Image.LANCZOS)
    (OUT / folder).mkdir(parents=True, exist_ok=True)
    img.save(OUT / folder / f'{name}.webp', quality=88, method=6)
    sizes.setdefault(folder, {})[name] = [img.width, img.height]


def cut_grid(im, folder, names, cols, rows):
    w, h = im.size
    for k, name in enumerate(names):
        c, r = k % cols, k // cols
        cell = im.crop((round(c * w / cols), round(r * h / rows), round((c + 1) * w / cols), round((r + 1) * h / rows)))
        a = np.array(cell)[:, :, 3]
        cell.putalpha(Image.fromarray(np.where(a > 24, a, 0).astype(np.uint8)))
        save(cell, folder, name)


def cut_pieces(im, folder, names, cols):
    a = np.array(im)[:, :, 3] > 24
    lab, n = ndimage.label(a)
    areas = ndimage.sum(a, lab, range(1, n + 1))
    big = sorted(range(n), key=lambda i: -areas[i])[: len(names)]
    if len(big) < len(names):
        raise SystemExit(f'{folder}: only {n} pieces')
    objs = ndimage.find_objects(lab)
    # small loose pieces (a chair, a ribbon end, a strap) go to the nearest big picture
    owner = {i: i for i in big}
    for i in range(n):
        if i in owner:
            continue
        sy, sx = objs[i]
        cy, cx = (sy.start + sy.stop) / 2, (sx.start + sx.stop) / 2

        def dist(j):
            by, bx = objs[j]
            dy = max(by.start - cy, 0, cy - by.stop)
            dx = max(bx.start - cx, 0, cx - bx.stop)
            return dy * dy + dx * dx
        owner[i] = min(big, key=dist)
    group = np.zeros_like(lab)
    for i, o in owner.items():
        group[lab == i + 1] = o + 1
    boxes = []
    for o in big:
        ys, xs = np.nonzero(group == o + 1)
        boxes.append(((slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1)), o))
    boxes.sort(key=lambda b: (b[0][0].start + b[0][0].stop) / 2)
    rows = [boxes[k:k + cols] for k in range(0, len(boxes), cols)]
    order = [b for r in rows for b in sorted(r, key=lambda b: b[0][1].start)]
    arr = np.array(im)
    for (sl, i), name in zip(order, names):
        piece = arr[sl].copy()
        piece[..., 3] = np.where(group[sl] == i + 1, piece[..., 3], 0)
        save(Image.fromarray(piece), folder, name)


def main():
    for sheet, (folder, names, cols, rows) in SHEETS.items():
        p = find(sheet)
        if not p:
            print('missing', sheet)
            continue
        im = Image.open(p).convert('RGBA')
        if sheet in HAZE:
            # this sheet came with a light see-through haze around the figures: drop it
            arr = np.array(im)
            arr[..., 3] = np.where(arr[..., 3] > 170, arr[..., 3], 0)
            im = Image.fromarray(arr)
        if rows:
            cut_grid(im, folder, names, cols, rows)
        else:
            cut_pieces(im, folder, names, cols)
    (OUT / 'bg').mkdir(parents=True, exist_ok=True)
    for b in BGS:
        for o, size in (('yatay', (1600, 900)), ('dikey', (900, 1600))):
            p = find(f'{b}-{o}')
            if not p and not find(f'{b}-yatay'):
                print('background not drawn yet:', b)
                break
            if p:
                im = Image.open(p).convert('RGB')
            else:
                # no portrait picture yet: the middle of the landscape one for now
                im = Image.open(find(f'{b}-yatay')).convert('RGB')
                w, h = im.size
                cw = round(h * 9 / 16)
                im = im.crop(((w - cw) // 2, 0, (w + cw) // 2, h))
                print('portrait from landscape:', b)
            im.resize(size, Image.LANCZOS).save(OUT / 'bg' / f'{b}-{o}.webp', quality=84, method=6)
    SIZES.write_text(json.dumps(sizes, indent=1))
    print('sprites', sum(len(v) for v in sizes.values()))


if __name__ == '__main__':
    main()
