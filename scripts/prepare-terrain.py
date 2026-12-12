"""Build the 3D height grid and terrain surface from GTADB and local V17 tiles."""

from array import array
from hashlib import sha256
from math import cos, radians, sin
from pathlib import Path
from struct import pack
import sys
from urllib.request import urlopen

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
REVISION = "b79b580b0c0ed5b9edb5e09bc9589e1ed6ac9a71"
SOURCE = f"https://raw.githubusercontent.com/rolux/gtadb.org/{REVISION}/maps/data/6/elevation.bin"
CHECKSUM = "a156d8aa2667115f310797688f740cd139efdc1395a2aeadf1e590b06e5fee86"
SOURCE_WIDTH, SOURCE_HEIGHT = 1536, 1748
MAP_WIDTH, MAP_HEIGHT = 6656, 9216
GRID_WIDTH, GRID_HEIGHT = 201, 277
GRID_NAME = "leonida-v17.bin"
SURFACE_NAME = "leonida-relief-v1.webp"


def build_height_grid(output):
    with urlopen(SOURCE, timeout=30) as response:
        data = response.read()
    if len(data) != SOURCE_WIDTH * SOURCE_HEIGHT * 2 or sha256(data).hexdigest() != CHECKSUM:
        raise ValueError("The GTADB elevation file does not match the pinned revision")
    heights = array("H")
    heights.frombytes(data)
    if sys.byteorder != "little":
        heights.byteswap()

    grid = array("H")
    for row in range(GRID_HEIGHT):
        y = row * MAP_HEIGHT / (GRID_HEIGHT - 1)
        for col in range(GRID_WIDTH):
            x = col * MAP_WIDTH / (GRID_WIDTH - 1)
            # Undo the V17 crop and half-resolution projection, then apply the GTADB grid calibration.
            gx, gy = 2 * (x - 5120), 2 * (5120 - y)
            sx = 1108.532445611 + gx * 0.083188297074
            sy = 938.090772693 - gy * 0.083188297074
            left, top = int(sx), int(sy)
            fx, fy = sx - left, sy - top
            raw = 0
            for dy, wy in ((0, 1 - fy), (1, fy)):
                for dx, wx in ((0, 1 - fx), (1, fx)):
                    value = heights[(top + dy) * SOURCE_WIDTH + left + dx]
                    metres = max(0, value / 92.466616 - 303.1033271360121)
                    raw += metres * wx * wy
            grid.append(round(raw * 10))
    if sys.byteorder != "little":
        grid.byteswap()
    (output / GRID_NAME).write_bytes(pack("<HH", GRID_WIDTH, GRID_HEIGHT) + grid.tobytes())


def ground_masks(size):
    # Separate physical features from the artwork. Keep colours and lettering out of the surface.
    source = Image.new("RGB", (MAP_WIDTH // 2, MAP_HEIGHT // 2))
    tiles = ROOT / "public/map/yanis-v17/-1"
    for x in range(0, source.width, 256):
        for y in range(0, source.height, 256):
            with Image.open(tiles / f"{x // 256}-{y // 256}.webp") as tile:
                source.paste(tile, (x, y))
    red, green, blue = np.asarray(source.resize(size, Image.Resampling.LANCZOS), dtype=np.int16).transpose(2, 0, 1)
    water = (blue > red + 24) & (green > red + 12)
    # Broad areas of near-neutral colour correspond to development. Thin text and street lines wash out.
    urban = (np.maximum(red, green) - blue < 26) & (red > 140) & ~water
    marsh = (green > red + 35) & (blue > red + 10) & ~water
    sand = (red > green + 5) & (green > blue + 36) & (red > 205) & ~water
    bright = (red > 227) & (green > 230) & (blue > 187) & ~water
    # Suppress thin lettering over the sea while retaining the coastline on either side.
    water |= soften(water, 7) > 0.62
    # Keep long strokes through the widened road mask, removing small letters and symbols.
    widened = np.asarray(Image.fromarray(bright.astype(np.uint8)).filter(ImageFilter.MaxFilter(5)), dtype=bool)
    road = np.zeros(bright.shape, dtype=bool)
    for angle in range(0, 180, 12):
        direction = radians(angle)
        line = bright.copy()
        for step in (-23, -17, -11, -5, 5, 11, 17, 23):
            offset = round(sin(direction) * step), round(cos(direction) * step)
            line &= np.roll(widened, offset, (0, 1))
        road |= line
    return water, urban, marsh, sand, road


def soften(mask, pixels):
    image = Image.fromarray(mask.astype(np.uint8) * 255)
    return np.asarray(image.filter(ImageFilter.GaussianBlur(pixels)), dtype=np.float32) / 255


def build_surface(output):
    size = (MAP_WIDTH * 3 // 8, MAP_HEIGHT * 3 // 8)
    water_mask, urban_mask, marsh_mask, sand_mask, road_mask = ground_masks(size)
    water = soften(water_mask, 0.55)
    shore = np.clip((1 - soften(water_mask, 20)) * 1.9, 0, 1)
    urban = np.clip((soften(urban_mask, 9) - 0.35) * 2.1, 0, 1)
    marsh = soften(marsh_mask, 6)
    sand = np.clip(soften(sand_mask, 3) * 1.5, 0, 1)
    road = soften(road_mask, 0.8)
    height_data = np.frombuffer((output / GRID_NAME).read_bytes(), dtype="<u2", offset=4).reshape(GRID_HEIGHT, GRID_WIDTH)
    relief = Image.fromarray(height_data.astype(np.float32)).resize(size, Image.Resampling.BILINEAR)
    upland = np.clip(np.asarray(relief) / 2600, 0, 1)
    rng = np.random.default_rng(17)

    def noise(columns, rows):
        field = Image.fromarray(rng.integers(0, 256, (rows, columns), dtype=np.uint8))
        return np.asarray(field.resize(size, Image.Resampling.BICUBIC), dtype=np.float32) / 255 - 0.5

    coarse, fine = noise(54, 75), noise(860, 1190)
    canopy = np.clip(0.4 + upland * 0.55 + coarse * 0.76 + marsh * 0.38, 0, 1)
    grain = fine * 18 + noise(240, 333) * 11

    pixels = np.empty((*water.shape, 3), dtype=np.uint8)
    for channel, (field, forest, built, beach, paving, deep, shallow) in enumerate(zip(
        (129, 137, 89), (54, 78, 47), (122, 119, 106), (186, 164, 121),
        (168, 161, 140), (25, 65, 84), (44, 122, 123),
    )):
        land = field + (forest - field) * canopy
        land += (beach - land) * sand
        land += (built - land) * urban * 0.78
        land += (paving - land) * road * 0.44
        sea = deep + (shallow - deep) * shore + fine * (1 + shore * 4)
        channel_value = (land + grain) * (1 - water) + sea * water
        pixels[:, :, channel] = np.clip(channel_value, 0, 255).astype(np.uint8)
    Image.fromarray(pixels).save(output / SURFACE_NAME, quality=84, method=4)


if __name__ == "__main__":
    destination = ROOT / "public/terrain"
    destination.mkdir(parents=True, exist_ok=True)
    build_height_grid(destination)
    build_surface(destination)
