#!/usr/bin/env python3
"""Compile le catalogue régional lisible en ressource JS utilisable hors ligne par WebView."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]
src=root/'sources_assets/decor/regions/catalogue.json'
data=json.loads(src.read_text())
assert all(v['default'] in data['profiles'] for v in data['countries'].values())
assert all(v['profile'] in data['profiles'] for v in data['rules'])
(root/'sources_assets/regions777-data.js').write_text('/* Généré par outils/compiler_regions777.py ; modifier decor/regions/catalogue.json. */\nwindow.RegionData777='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')

for cc,country in data['countries'].items():
    path=root/'sources_assets/decor/regions/pays'/f'{cc}.json'
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps({'country':cc,**country,'rules':[r for r in data['rules'] if cc in r['countries']]},ensure_ascii=False,indent=2)+'\n')
for key,profile in data['profiles'].items():
    path=root/'sources_assets/decor/regions/profils'/f'{key}.json'
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps({'id':key,**profile},ensure_ascii=False,indent=2)+'\n')
