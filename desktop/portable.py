"""Assemble les archives à partir du runtime officiel et de la page produite. Aucune publication."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
WIN = "911cf1d9f6f0af55971f53a3e316b5c22706eaba6c54095f976446932c3cfd82"


def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def emit(archive, name, data):
    entry = ZipInfo("FOGLINE/" + name, (2026, 12, 15, 0, 0, 0))
    entry.create_system = 3
    entry.external_attr = (0o100755 if name.endswith(".exe") else 0o100644) << 16
    archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=6)


def app(archive, prefix):
    for path in sorted((ROOT / "app").rglob("*"), key=lambda p: p.as_posix()):
        if path.is_file():
            emit(archive, prefix + path.relative_to(ROOT / "app").as_posix(), path.read_bytes())


def package(runtime, out):
    if digest(runtime) != WIN:
        raise ValueError("Le SHA-256 du runtime Electron 45.7.0 x64 ne correspond pas.")
    out.mkdir(parents=True, exist_ok=True)
    subprocess.run(["node", "stage.js"], cwd=ROOT, check=True)
    guide = (ROOT / "LANCEMENT.txt").read_text(encoding="utf-8").replace("\n", "\r\n").encode("utf-8-sig")
    win = out / f"FOGLINE-{VERSION}-Windows-x64.zip"
    web = out / f"FOGLINE-{VERSION}-Web.zip"
    with ZipFile(runtime) as base, ZipFile(win, "w") as archive:
        for name in sorted(base.namelist()):
            if name.endswith("/") or name == "resources/default_app.asar":
                continue
            emit(archive, "FOGLINE.exe" if name == "electron.exe" else name, base.read(name))
        for name in ("package.json", "main.js", "preload.js"):
            emit(archive, "resources/app/" + name, (ROOT / name).read_bytes())
        emit(archive, "LANCEMENT.txt", guide)
        app(archive, "resources/app/app/")
    with ZipFile(web, "w") as archive:
        app(archive, "")
        emit(archive, "LANCEMENT.txt", guide)
    for path, prefix in ((win, "resources/app/app/"), (web, "")):
        with ZipFile(path) as archive:
            corrupt = archive.testzip()
            if corrupt or len(set(archive.namelist())) != len(archive.namelist()):
                raise ValueError(f"Défaut d’archive {corrupt or 'doublon'}")
            if archive.read("FOGLINE/" + prefix + "index.html") != (ROOT.parent / "index.html").read_bytes():
                raise ValueError("Page inattendue")
            if path == win:
                with archive.open("FOGLINE/FOGLINE.exe") as exe:
                    header = exe.read(4096)
                    offset = struct.unpack_from("<I", header, 60)[0]
                    if header[:2] != b"MZ" or header[offset:offset+6] != b"PE\0\0\x64\x86":
                        raise ValueError("Exécutable PE x64 attendu")
                if "FOGLINE/resources/default_app.asar" in archive.namelist():
                    raise ValueError("Application Electron par défaut")
            print(digest(path), path.name, path.stat().st_size, len(archive.namelist()))


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("runtime", type=Path, help="electron-v45.7.0-win32-x64.zip")
    cli.add_argument("--out", type=Path, default=ROOT / "dist")
    args = cli.parse_args()
    package(args.runtime, args.out)
