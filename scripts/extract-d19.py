"""Regenerate local UI crops. Run from the project root with the HIMA-20261219 package."""
import argparse
import csv
import hashlib
from pathlib import Path
import re
import subprocess

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("batch", type=Path, help="HIMA-20261219 containing r03 and r04")
args = parser.parse_args()
frames = {}
for rev in ("r03", "r04"):
    folder = args.batch / rev
    with (folder / "manifest.csv").open(encoding="utf-8-sig") as manifest:
        for row in csv.DictReader(manifest):
            file = folder / row["file"]
            key = "D19-" + row["id"]
            if key in frames or hashlib.sha256(file.read_bytes()).hexdigest() != row["sha256"]:
                raise ValueError(key)
            frames[key] = (file, row)
print("Verified", len(frames), "references")
for path in [Path("assets/d19"), Path("assets/journeys")]:
    with (path / "source.csv").open() as manifest:
        for record in csv.DictReader(manifest):
            key = record["frame"]
            if not key.startswith("D19-"):
                continue
            file, row = frames[key]
            if row["source"] not in {"ADB", "鸿蒙智行", "Android 12 真机"} or row["notification"] != "none":
                raise ValueError("Review frame before use: " + key)
            crop = record["source_region"]
            if not re.fullmatch(r"\d+x\d+\+\d+\+\d+", crop):
                raise ValueError(crop)
            target = path / record["asset"]
            data = subprocess.check_output(["magick", str(file), "-crop", crop, "+repage", "-strip", "-quality", "92", "webp:-"])
            if not target.is_file() or target.read_bytes() != data:
                temp = target.with_suffix(".tmp")
                temp.write_bytes(data)
                temp.replace(target)
            print(key, record["asset"], crop)
