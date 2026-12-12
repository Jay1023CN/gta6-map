"""Build static Leaflet tiles from the pinned Yanis V17 raster. Requires Pillow."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlretrieve

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = (
    "https://raw.githubusercontent.com/rolux/gtadb.org/"
    "6acc1b555ed68255078b850f5d4a984610fa1910/maps/tiles/6/yanis,17/4"
)
# Source level 4 has 16,384 pixels per axis. The crop excludes the reference panel.
LEFT, TOP, RIGHT, BOTTOM = 3072, 3072, 9728, 12288
SIZE = 256


def download(job):
    x, y, directory = job
    name = f"4,{y},{x}.jpg"
    path = directory / name
    urlretrieve(f"{SOURCE}/{name}", path)
    return x, y, path


def write_tile(job):
    image, destination, x, y = job
    tile = image.crop((x * SIZE, y * SIZE, (x + 1) * SIZE, (y + 1) * SIZE))
    tile.save(destination / f"{x}-{y}.webp", quality=82, method=4)


def write_overview(tiles):
    width, height = (RIGHT - LEFT) // 8, (BOTTOM - TOP) // 8
    overview = Image.new("RGB", (width, height))
    for y in range(0, height, SIZE):
        for x in range(0, width, SIZE):
            with Image.open(tiles / f"{x // SIZE}-{y // SIZE}.webp") as tile:
                overview.paste(tile, (x, y))
    overview.resize((width // 2, height // 2), Image.Resampling.LANCZOS).save(
        ROOT / "public/leonida-overview-v17.webp", quality=84, method=6
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--detail-source", type=Path, help="local GTADB Yanis V17 level-5 JPEG directory")
    args = parser.parse_args()
    output = ROOT / "public/map/yanis-v17"
    if args.detail_source:
        # Source level 5 doubles the base crop coordinates. Keep every tile at native size.
        destination = output / "1"
        destination.mkdir(parents=True, exist_ok=True)
        for x in range(LEFT * 2 // SIZE, RIGHT * 2 // SIZE):
            for y in range(TOP * 2 // SIZE, BOTTOM * 2 // SIZE):
                with Image.open(args.detail_source / f"5,{y},{x}.jpg") as tile:
                    tile.save(destination / f"{x - LEFT * 2 // SIZE}-{y - TOP * 2 // SIZE}.webp", quality=90)
        print(f"Level 1: {len(list(destination.glob('*.webp')))} native tiles", flush=True)
        return

    image = Image.new("RGB", (RIGHT - LEFT, BOTTOM - TOP), (44, 104, 166))
    with TemporaryDirectory() as directory, ThreadPoolExecutor(max_workers=10) as pool:
        jobs = [
            (x, y, Path(directory))
            for x in range(LEFT // SIZE, RIGHT // SIZE)
            for y in range(TOP // SIZE, BOTTOM // SIZE)
        ]
        for x, y, path in pool.map(download, jobs):
            with Image.open(path) as tile:
                image.paste(tile, (x * SIZE - LEFT, y * SIZE - TOP))

        for zoom in range(-6, 1):
            scale = 2 ** -zoom
            size = (image.width // scale, image.height // scale)
            level = image.resize(size, Image.Resampling.LANCZOS)
            padded_size = tuple(-(-length // SIZE) * SIZE for length in size)
            padded = Image.new("RGB", padded_size, (44, 104, 166))
            padded.paste(level)
            destination = output / str(zoom)
            destination.mkdir(parents=True, exist_ok=True)
            jobs = [
                (padded, destination, x, y)
                for x in range(padded.width // SIZE)
                for y in range(padded.height // SIZE)
            ]
            for _ in pool.map(write_tile, jobs):
                pass
            print(f"Level {zoom}: {len(jobs)} tiles", flush=True)

    write_overview(output / "-3")


if __name__ == "__main__":
    main()
