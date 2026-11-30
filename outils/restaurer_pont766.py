"""Extrait uniquement le pont Android vérifié de l'APK 7.66 pour la livraison 7.83."""
import argparse
import hashlib
from pathlib import Path
import zipfile

APK_SHA256 = 'b22e7bddf446a7bf28261b63eb4b2041287e079af2e00b184fad202d6505ed4c'
DEX_SHA256 = '0a6b295ad1fcee05767a8d39eadc09056bea3b113bbb4cc9627ac2ac676e9d80'

def restore(apk, output):
    raw = Path(apk).read_bytes()
    if hashlib.sha256(raw).hexdigest() != APK_SHA256:
        raise ValueError('APK 7.66 différent de la référence vérifiée')
    with zipfile.ZipFile(apk) as archive:
        dex = archive.read('classes3.dex')
    if hashlib.sha256(dex).hexdigest() != DEX_SHA256:
        raise ValueError('Pont Android différent de la référence vérifiée')
    Path(output).write_bytes(dex)
    return DEX_SHA256

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('apk', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    print(restore(args.apk, args.output))
