# Build models/textures/detail0-2.jpg from Poly Haven photo textures (CC0).
#   python3 tools/textures/build-detail-maps.py
# Each map packs three materials, one per color channel. A channel holds the photo's brightness with its broad
# shading removed (a wrapped Gaussian high-pass, so the tile still repeats seamlessly), scaled to a common
# contrast around mid-gray. The game multiplies each surface's own color by it, so the village keeps its
# palette and gains the photographed grain. The shader tiles each map at the photo's real size, printed here.
# Needs Python 3 with numpy and Pillow, and network access.
import io, json, sys, urllib.request
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "models" / "textures"
SIZE = 1024
MAPS = [["sparse_grass", "brown_mud_dry", "asphalt_02"],              # grass, ground (soil), asphalt
        ["concrete_pavers", "red_brick", "rectangular_facade_tiles"],  # paving, brick, wall tile
        ["painted_plaster_wall", "concrete_floor_02", "sand_01"]]      # stone walls, stone floors, sand
UA = {"User-Agent": "Mozilla/5.0"}


def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()


def detail(name):
    files = json.loads(fetch(f"https://api.polyhaven.com/files/{name}"))
    img = Image.open(io.BytesIO(fetch(files["Diffuse"]["1k"]["jpg"]["url"]))).convert("RGB").resize((SIZE, SIZE), Image.LANCZOS)
    a = np.asarray(img, dtype=np.float64) / 255
    lum = a @ [.2126, .7152, .0722]
    # Remove shading broader than an eighth of the tile, by a Gaussian in the frequency domain (it wraps).
    f = np.fft.fftfreq(SIZE)
    sigma = SIZE / 8
    g = np.exp(-2 * (np.pi * sigma) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2))
    hp = lum - np.real(np.fft.ifft2(np.fft.fft2(lum) * g))
    out = np.clip(.5 + hp / (hp.std() + 1e-9) * .16, 0, 1)
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    info = json.loads(fetch("https://api.polyhaven.com/assets?t=textures"))
    credits = []
    for k, names in enumerate(MAPS):
        rgb = np.stack([detail(n) for n in names], axis=-1)
        Image.fromarray((rgb * 255 + .5).astype(np.uint8)).save(OUT / f"detail{k}.jpg", quality=90, subsampling=0)
        for c, n in enumerate(names):
            w = info[n]["dimensions"][0] / 1000
            credits.append(f"detail{k}.jpg {'RGB'[c]}: {n} ({w:.2f} m tile), by {', '.join(info[n]['authors'])}")
            print(credits[-1])
    (OUT / "CREDITS.txt").write_text("Photo textures from Poly Haven (https://polyhaven.com), released under CC0.\n"
                                     "Each channel is the photo's high-passed brightness.\n\n" + "\n".join(credits) + "\n")


main()
