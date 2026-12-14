# 立ち絵の素材（assets/tachie/*.jpg・白背景）を、背景を抜いて縮め、src/js/21-looks.js に埋め込む
#   python3 tools/pack_tachie.py          … 書き出す
#   python3 tools/pack_tachie.py sheet    … 確認用の一覧（test/_shots/tachie-sheet.png）も出す
# 要るもの：Pillow / numpy / opencv-python（ビルドには要らない。素材を足したときだけ回す）
import os, sys, io, base64, json
import numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'assets/tachie')
# key, 顔の中心 x, y, 顔を囲む正方形の一辺（元画像 896×1344 の座標）, テーマ色, 追加の背景の種（枠つき背景など）
LOOKS = [
  # key, 顔の中心 x, y, 一辺, テーマ色, オプション（shadow は 1 か、影を探し始める高さ 0〜1。tol 背景とみなす色の幅 / seeds 追加の背景の種 [(x, y, tol)] / holes 囲まれた白の中の点 / shadow 足元の影を半透明に）
  ('01-arcade-hoodie',   447, 190, 300, '#ff8fb8', {}),
  ('02-arcade-punk',     455, 165, 240, '#f2564f', {'shadow': 1}),
  ('03-arcade-neon',     570, 190, 240, '#ff2fa0', {'shadow': 1}),
  ('04-clerk-curly',     455, 145, 290, '#6b6470', {}),
  ('05-clerk-glasses',   520, 225, 260, '#56586a', {'shadow': 1}),
  ('06-moth-dark',       420, 250, 170, '#c9a25a', {}),
  ('07-moth-coat',       465, 235, 190, '#e0a24a', {'shadow': 1}),
  ('08-weather-cloud',   410, 300, 240, '#4f9bf0', {}),
  ('09-vending-red',     445, 125, 200, '#e23b3b', {}),
  ('10-witch-green',     455, 225, 300, '#3f8f5a', {}),
  ('11-hero-orange',     495, 105, 230, '#ff9a2e', {}),
  ('12-slime-yellow',    480,  95, 230, '#f2cf1f', {}),
  ('13-slime-kid',       470, 240, 400, '#ffb62e', {'shadow': 1}),
  ('14-fox-mechanic',    480, 225, 200, '#e0303a', {'seeds': [(70, 110, 4)]}),
  ('15-jellyfish',       447, 430, 280, '#63d6b0', {'tol': 9}),
  ('16-moth-red',        447, 290, 220, '#d2562a', {}),
  ('17-weather-raincoat',460, 300, 240, '#3f8fff', {'shadow': 0.74}),
]
FULL_H, BUST = 540, 256
HOLES = {   # 輪郭に囲まれて外とつながっていない背景（脚の間・髪のすき間）。sheet で出る候補から目で選ぶ
  '01-arcade-hoodie': [(457, 1121)], '02-arcade-punk': [(490, 1126), (357, 261)], '03-arcade-neon': [(495, 1023), (338, 151), (465, 1258)],
  '04-clerk-curly': [(464, 1197)], '05-clerk-glasses': [(490, 1082), (404, 25), (333, 90), (302, 100)], '06-moth-dark': [(473, 1079)],
  '07-moth-coat': [(449, 1203)], '08-weather-cloud': [(451, 978), (250, 1052)],
  '10-witch-green': [(139, 583), (85, 671), (97, 730), (169, 927), (691, 714)], '13-slime-kid': [(537, 1093)],
  '15-jellyfish': [(451, 1050)], '17-weather-raincoat': [(434, 970)],
}
DEBUG = []

def cutout(key, path, o):
    bgr = cv2.imread(path)
    h, w = bgr.shape[:2]
    px = bgr.astype(np.int16)
    tol = o.get('tol', 20)
    corners = [(3, 3), (w - 4, 3), (3, h - 4), (w - 4, h - 4)]
    ref = np.median(np.array([bgr[y, x] for x, y in corners]), axis=0)
    d = np.abs(px - ref.astype(np.int16)).max(axis=2)
    region = np.zeros((h, w), bool)
    def grow(mask, pts):
        n, lbl = cv2.connectedComponents(mask.astype(np.uint8), connectivity=4)
        for x, y in pts:
            if mask[y, x]: region[lbl == lbl[y, x]] = True
        return lbl
    edge_pts = [(x, 2) for x in range(2, w, 40)] + [(x, h - 3) for x in range(2, w, 40)] + [(2, y) for y in range(2, h, 40)] + [(w - 3, y) for y in range(2, h, 40)]
    grow(d <= tol, edge_pts + list(HOLES.get(key, [])))
    for x, y, t in o.get('seeds', []):
        r2 = np.median(bgr[y - 3:y + 4, x - 3:x + 4].reshape(-1, 3), axis=0)
        d2 = np.abs(px - r2.astype(np.int16)).max(axis=2)
        grow(d2 <= t, [(x, y)])
    # 囲まれた白（脚の間など）の候補を調べる用
    tight = (d <= 6) & ~region
    n, lbl, st, cen = cv2.connectedComponentsWithStats(tight.astype(np.uint8), connectivity=4)
    for i in range(1, n):
        if st[i, cv2.CC_STAT_AREA] > 500:
            ys, xs = np.where(lbl == i); j = len(xs) // 2
            DEBUG.append((key, int(xs[j]), int(ys[j]), int(st[i, cv2.CC_STAT_AREA])))
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).copy()
    soft = np.zeros((h, w), np.float32)
    if o.get('shadow'):
        ratio = bgr.astype(np.float32) / np.maximum(ref, 1)
        sh = (ratio.max(axis=2) - ratio.min(axis=2) <= 0.09) & (ratio.min(axis=2) >= 0.55) & ~region
        sh[: int(h * (o['shadow'] if o['shadow'] < 1 else 0.55))] = False
        n, lbl = cv2.connectedComponents(sh.astype(np.uint8), connectivity=8)
        near = cv2.dilate(region.astype(np.uint8), np.ones((7, 7), np.uint8)) > 0
        ids = np.unique(lbl[near & sh]); ids = ids[ids > 0]
        shm = np.isin(lbl, ids)
        soft[shm] = np.clip((1 - ratio.mean(axis=2)[shm]) * 255 * 0.8, 0, 255)
        rgb[shm] = (38, 36, 60)
        region = region | shm
    opaque = cv2.erode((~region).astype(np.uint8), np.ones((3, 3), np.uint8))
    alpha = cv2.GaussianBlur(opaque.astype(np.float32) * 255, (0, 0), 0.7)
    alpha = np.maximum(alpha, cv2.GaussianBlur(soft, (0, 0), 1.2) * (opaque == 0))
    rgba = np.dstack([rgb, alpha.astype(np.uint8)])
    return Image.fromarray(rgba, 'RGBA')

def webp(im, q=80):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def main():
    out, sheet = [], []
    for key, cx, cy, s, color, o in LOOKS:
        im = cutout(key, os.path.join(SRC, key + '.jpg'), o)
        W, H = im.size
        # バストアップ：顔の正方形を 1.7 倍に広げた正方形（上は頭の上に少し余白）
        S = min(int(s * 1.7), W)
        bx = int(min(max(cx - S / 2, 0), W - S)); by = int(max(cy - s * 0.62, 0))
        bust = im.crop((bx, by, bx + S, by + S)).resize((BUST, BUST), Image.LANCZOS)
        # 顔：バストアップの中の位置（0〜1）
        fx, fy, fs = (cx - s / 2 - bx) / S, (cy - s / 2 - by) / S, s / S
        fy = max(fy, 0)
        bb = im.getbbox()
        full = im.crop((bb[0], bb[1], bb[2], bb[3]))
        fw = round(full.width * FULL_H / full.height)
        full = full.resize((fw, FULL_H), Image.LANCZOS)
        out.append({'k': key, 'c': color, 'f': [round(fx, 3), round(fy, 3), round(fs, 3)], 'w': fw, 'h': FULL_H, 'bust': webp(bust), 'full': webp(full)})
        sheet.append((key, bust, full, (fx, fy, fs)))
    js = ('// 立ち絵の素材（tools/pack_tachie.py が assets/tachie から作る。手で書き換えない）\n'
          '// k 名前 / c テーマ色 / f バストアップの中の顔の位置（x, y, 一辺。0〜1）/ bust バストアップ / full 全身\n'
          'const LOOKS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('},{', '},\n{') + ';\n')
    open(os.path.join(ROOT, 'src/js/21-looks-data.js'), 'w', encoding='utf-8').write(js)
    print('looks', len(out), 'bytes', len(js))
    if len(sys.argv) > 1 and sys.argv[1] == 'sheet':
        cols = 6; cw, ch = 300, 600 + 300
        rows = (len(sheet) + cols - 1) // cols
        S = Image.new('RGB', (cols * cw, rows * ch), (90, 60, 140))
        for i, (key, bust, full, f) in enumerate(sheet):
            x, y = (i % cols) * cw, (i // cols) * ch
            bg = Image.new('RGB', (cw, ch), (40, 44, 70) if (i + i // cols) % 2 else (255, 120, 170))
            S.paste(bg, (x, y))
            fr = full.copy(); fr.thumbnail((cw, 600)); S.paste(fr, (x + (cw - fr.width) // 2, y), fr)
            S.paste(bust.resize((150, 150)), (x, y + 620), bust.resize((150, 150)))
            fc = bust.crop((int(f[0] * BUST), int(f[1] * BUST), int((f[0] + f[2]) * BUST), int((f[1] + f[2]) * BUST))).resize((150, 150))
            S.paste(fc, (x + 150, y + 620), fc)
        os.makedirs(os.path.join(ROOT, 'test/_shots'), exist_ok=True)
        S.save(os.path.join(ROOT, 'test/_shots/tachie-sheet.png'))
        for d in DEBUG: print('hole?', d)   # まだ残っている白のかたまり
main()
