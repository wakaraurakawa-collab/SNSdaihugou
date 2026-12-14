# 事務所の人の写真（assets/staff/pool/*.png）を小さくして、src/js/21-staff-data.js に埋め込む
#   python3 tools/pack_staff.py     要るもの：Pillow（素材を差し替えたときだけ回す）
#   pool には切り分けた顔（face-1〜6）と全身（body-1〜8）を置いてある。face-N と body-N（1〜6）は同じ人。
#   first-*.png は最初にもらった3枚（予備）。誰にどの人を当てるかは下の WHO で決める
import os, io, base64, json
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
POOL = os.path.join(ROOT, 'assets/staff/pool')
WHO = {'tanto': 2, 'chief': 5, 'sales': 3}       # 役 → pool の番号
FACE = 112                                        # 顔アイコンの一辺
BODY_H = 320                                      # 全身の高さ
# 顔の切り抜き（中心 x, y と一辺。元画像に対する 0〜1）
FACE_CROP = {2: (0.5, 0.44, 0.74), 3: (0.5, 0.42, 0.74), 5: (0.5, 0.42, 0.74), 6: (0.52, 0.44, 0.74)}
def url(im, q):
    b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
face, body = {}, {}
shots = os.path.join(ROOT, 'test/_shots')
for key, n in WHO.items():
    im = Image.open(os.path.join(POOL, f'face-{n}.png')).convert('RGB')
    W, H = im.size
    cx, cy, s = FACE_CROP.get(n, (0.5, 0.42, 0.74))
    side = int(min(W, H) * s)
    x = int(min(max(cx * W - side / 2, 0), W - side)); y = int(min(max(cy * H - side / 2, 0), H - side))
    fc = im.crop((x, y, x + side, y + side)).resize((FACE, FACE), Image.LANCZOS)
    face[key] = url(fc, 82)
    bd = Image.open(os.path.join(POOL, f'body-{n}.png')).convert('RGB')
    bd = bd.resize((round(bd.width * BODY_H / bd.height), BODY_H), Image.LANCZOS)
    body[key] = url(bd, 74)
    if os.path.isdir(shots): fc.save(os.path.join(shots, f'staff-{key}.png')); bd.save(os.path.join(shots, f'staff-body-{key}.png'))
dump = lambda d: json.dumps(d, separators=(',', ':')).replace('","', '",\n"')
js = ('// 事務所の人の写真（tools/pack_staff.py が assets/staff/pool から作る。手で書き換えない）\n'
      'const STAFF_PHOTO = ' + dump(face) + ';\nconst STAFF_BODY = ' + dump(body) + ';\n')
open(os.path.join(ROOT, 'src/js/21-staff-data.js'), 'w', encoding='utf-8').write(js)
print('staff photos', len(face), 'bytes', len(js))
