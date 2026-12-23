#!/usr/bin/env python3
"""ファン（コメント欄・DM・投げ銭）のアイコンを束ねる。
assets/fanicon/sheet-*.png（黒地に丸いアイコンが 横10×縦5 で並んだ画像）から1つずつ切り出し、
72px の WebP にして src/js/21-fanicon-data.js に data URL の配列 FAN_PICS として書き出す。
  python3 tools/pack_fanicon.py
素材を足すときは sheet-3.png … を同じ並び（10×5）で置いて、もう一度実行する。
"""
import base64, glob, io, os, statistics
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
COLS, ROWS, SIZE = 10, 5, 72

def runs(v, thr):
    on, out, i = v > thr, [], 0
    while i < len(on):
        if on[i]:
            j = i
            while j < len(on) and on[j]: j += 1
            out.append((i, j)); i = j
        else: i += 1
    return out

def cells(path):
    """丸の並びを画像から測って切り出す（丸は等間隔ではなく、行や列が数pxずつずれているため、均等なマス目では切らない）"""
    im = Image.open(path).convert('RGB')
    W, H = im.size
    a = np.asarray(im).astype(np.int16).max(axis=2) > 40
    rows = [r for r in runs(a.sum(1), W * 0.08) if r[1] - r[0] > H / ROWS * 0.5]
    cols = [c for c in runs(a.sum(0), H * 0.08) if c[1] - c[0] > W / COLS * 0.5]
    # 丸どうしがくっついて1つながりに見えるところは、数に合わせて等分する
    def split(rs, pitch):
        out = []
        for a0, a1 in rs:
            k = max(1, int(round((a1 - a0) / pitch)))
            out += [(int(round(a0 + (a1 - a0) * i / k)), int(round(a0 + (a1 - a0) * (i + 1) / k))) for i in range(k)]
        return out
    if len(rows) != ROWS: rows = split(rows, H / ROWS)
    if len(cols) != COLS: cols = split(cols, W / COLS)
    assert len(rows) == ROWS and len(cols) == COLS, (path, len(rows), len(cols))
    d = statistics.median([c[1] - c[0] for c in cols])          # 丸の直径
    out = []
    for (y0, y1) in rows:
        cy = (y0 + y1) / 2 if abs((y1 - y0) - d) < d * 0.05 else (y0 + d / 2 if y1 >= H - 1 else y1 - d / 2)   # 画像の端で欠けている行は、欠けていない側から測る
        for (x0, x1) in cols:
            cx = (x0 + x1) / 2
            h = min(d / 2 - 2.5, H - cy, cy, W - cx, cx)      # 縁の黒が入らないよう、わずかに内側。画像の端で欠けた丸は、欠けていない範囲に収める
            out.append(im.crop((int(round(cx - h)), int(round(cy - h)), int(round(cx + h)), int(round(cy + h)))).resize((SIZE, SIZE), Image.LANCZOS))
    return out

# 初期設定のままのアイコン（default-*.png）：人影の絵はそのまま使い、頭文字の絵は色だけ拾う（文字は名前に合わせてコードで描く）
BLANK_AT = {(0, 2), (0, 7), (1, 0), (1, 5), (2, 2), (2, 8), (3, 3), (3, 9), (4, 1), (4, 6)}
def defaults():
    blanks, inks = [], []
    for p in sorted(glob.glob(os.path.join(ROOT, 'assets', 'fanicon', 'default-*.png'))):
        for i, im in enumerate(cells(p)):
            if divmod(i, COLS) in BLANK_AT: blanks.append(im)
            else:
                # 地の色＝いちばん多い色（黒い余白と白い文字は除く）
                px = [q for q in list(im.getdata()) if max(q) > 60 and min(q) < 215]
                cnt = {}
                for q in px: k = (q[0] >> 3, q[1] >> 3, q[2] >> 3); cnt[k] = cnt.get(k, 0) + 1
                k = max(cnt, key=cnt.get)
                inks.append('#%02x%02x%02x' % (k[0] * 8 + 4, k[1] * 8 + 4, k[2] * 8 + 4))
    return blanks, inks

# 絵のシートの中で、使わないマス（行, 列）と、人影として使うマス
#   sheet-3：頭文字のアイコン5つは使わない（文字は名前に合わせてコードで描くため）。(2, 4) は既存の作品のキャラクターに見えるので使わない
#   sheet-4：(1, 7) 角のある赤いロボットの頭、(4, 3) スリッパをくわえた白い犬 は、既存の作品のキャラクターに見えるので使わない
SHEET_SKIP = {'sheet-3.png': {(0, 2), (1, 9), (2, 5), (3, 0), (4, 3), (2, 4)}, 'sheet-4.png': {(1, 7), (4, 3)}, 'sheet-6.png': {(2, 9)},
              'sheet-8.png': {(2, 0), (3, 5), (3, 7), (4, 2), (4, 9)}, 'sheet-9.png': {(0, 2), (1, 3), (2, 0), (3, 4), (4, 5), (0, 7), (2, 3)}}      # sheet-6 (2, 9)：黒い毛玉に大きな目。既存の作品のキャラクターに見える
# sheet-8：(2, 0) 火を吹く紫の竜、(3, 5) 大剣を背負った人物のスケッチ、(3, 7) ロボットのプラモデル、(4, 2) 仮面のヒーロー、(4, 9) ロボットの顔 は、既存の作品のキャラクターに見えるので使わない
# sheet-9：頭文字のアイコン5つは使わない（コードで描く）。(0, 7) 頬に十字傷の人物、(2, 3) 竜のカード は、既存の作品に見えるので使わない。(2, 8) は初期アイコン
SHEET_BLANK = {'sheet-3.png': {(1, 4)}, 'sheet-9.png': {(2, 8)}}
EXTRA_BLANKS = []

def main():
    pics = []
    for p in sorted(glob.glob(os.path.join(ROOT, 'assets', 'fanicon', 'sheet-*.png'))):
        name = os.path.basename(p)
        for i, im in enumerate(cells(p)):
            at = divmod(i, COLS)
            if at in SHEET_BLANK.get(name, ()): EXTRA_BLANKS.append(im)
            elif at not in SHEET_SKIP.get(name, ()): pics.append(im)
    urls = []
    for im in pics:
        buf = io.BytesIO(); im.save(buf, 'WEBP', quality=72, method=6)
        urls.append('data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode())
    with open(os.path.join(ROOT, 'src', 'js', '21-fanicon-data.js'), 'w', encoding='utf-8') as f:
        f.write('// tools/pack_fanicon.py が書き出す。手で直さない\n// ファンのアイコン（丸く切り抜いて使う 72px の絵）。' + str(len(urls)) + '枚\nconst FAN_PICS = [\n' + ',\n'.join("  '" + u + "'" for u in urls) + '\n];\n')
        blanks, inks = defaults()
        blanks += EXTRA_BLANKS
        bu = []
        for im in blanks:
            buf = io.BytesIO(); im.save(buf, 'WEBP', quality=72, method=6)
            bu.append('data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode())
        f.write('// 初期設定のままのアイコン：人影の絵（' + str(len(bu)) + '枚）と、頭文字アイコンの地の色（' + str(len(inks)) + '色）\nconst FAN_BLANK = [\n' + ',\n'.join("  '" + u + "'" for u in bu) + '\n];\nconst FAN_INK = ' + repr(inks).replace("'", '"') + ';\n')
        pics += blanks
    # 確認用の一覧
    sheet = Image.new('RGB', (COLS * 2 * SIZE, ((len(pics) + COLS * 2 - 1) // (COLS * 2)) * SIZE), 'white')
    for i, im in enumerate(pics): sheet.paste(im, ((i % (COLS * 2)) * SIZE, (i // (COLS * 2)) * SIZE))
    os.makedirs(os.path.join(ROOT, 'test', '_shots'), exist_ok=True)
    sheet.save(os.path.join(ROOT, 'test', '_shots', 'fanicon-contact.png'))
    print(len(urls), 'icons,', sum(len(u) for u in urls) // 1024, 'KB')

if __name__ == '__main__': main()
