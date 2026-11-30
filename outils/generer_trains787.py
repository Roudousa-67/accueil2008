"""Dessine trois rames orthographiques entières, sans raccord de vues en perspective."""
from pathlib import Path
W,H=1360,140
rows=[]
for index,(accent,double) in enumerate([('#1b5b91',True),('#ce3e43',False),('#347bb2',False)]):
 parts=[f'<g transform="translate(0 {index*H})">',f'<defs><linearGradient id="metal{index}" x2="0" y2="1"><stop stop-color="#f2f4f3"/><stop offset=".45" stop-color="#cbd4d8"/><stop offset=".8" stop-color="#eef0ec"/><stop offset="1" stop-color="#97a6ae"/></linearGradient><linearGradient id="glass{index}" x2="0" y2="1"><stop stop-color="#183343"/><stop offset=".5" stop-color="#386475"/><stop offset="1" stop-color="#172d3a"/></linearGradient></defs>']
 # Tous les toits des voitures sont à y=34 ; les roues partagent y=122.
 for x in range(160,1210,175):
  parts.append(f'<rect x="{x+8}" y="105" width="158" height="10" rx="3" fill="#465560"/>')
  for bx in [x+29,x+146]:
   parts.append(f'<rect x="{bx-18}" y="110" width="36" height="13" rx="4" fill="#39444b"/>')
   for wx in [bx-10,bx+10]:parts.append(f'<circle cx="{wx}" cy="122" r="8" fill="#25303a" stroke="#73828c" stroke-width="2"/><circle cx="{wx}" cy="122" r="3" fill="#a2adb3"/>')
 for x in [85,1275]:
  parts.append(f'<rect x="{x-24}" y="109" width="48" height="14" rx="5" fill="#36434c"/>')
  for wx in [x-14,x+14]:parts.append(f'<circle cx="{wx}" cy="122" r="8" fill="#25303a" stroke="#73828c" stroke-width="2"/>')
 parts.append(f'<path d="M160 34 H80 Q62 34 47 55 L16 93 Q5 110 30 112 H1330 Q1355 110 1344 93 L1313 55 Q1298 34 1280 34 H160 Z" fill="url(#metal{index})" stroke="#687b86" stroke-width="2"/>')
 # Bande continue parfaitement horizontale, découpée seulement aux soufflets.
 parts.append(f'<path d="{'M53 68 H1307 L1342 101 H18 Z' if double else 'M27 89 H1333 L1342 101 H18 Z'}" fill="{accent}"/>')
 for x in range(160,1210,175):
  if double:
   for y in [46,73]:
    for dx in [29,55,81,107,133]:parts.append(f'<rect x="{x+dx}" y="{y}" width="21" height="15" rx="3" fill="url(#glass{index})" stroke="#788b94"/>')
  else:
   for dx in [29,57,85,113]:parts.append(f'<rect x="{x+dx}" y="49" width="24" height="27" rx="4" fill="url(#glass{index})" stroke="#78909c"/>')
  parts.append(f'<rect x="{x+5}" y="44" width="17" height="59" rx="3" fill="#c1ccd1" stroke="#8598a2"/><rect x="{x+8}" y="48" width="11" height="23" rx="2" fill="url(#glass{index})"/><path d="M{x+14} 76 v20" stroke="#728793"/>')
  if x>160:parts.append(f'<rect x="{x-5}" y="39" width="10" height="69" rx="3" fill="#4d5a63"/><path d="M{x-2} 42 v63 M{x+2} 42 v63" stroke="#7c8990"/>')
 parts.append(f'<path d="M47 58 L70 42 H103 L80 69 L29 86 Z" fill="url(#glass{index})" stroke="#667e8c" stroke-width="2"/><path d="M1313 58 L1290 42 H1257 L1280 69 L1331 86 Z" fill="url(#glass{index})" stroke="#667e8c" stroke-width="2"/>')
 parts.append(f'<path d="M110 40 H160 M1200 40 H1250 M42 105 H1318" stroke="#ffffff" stroke-opacity=".6" stroke-width="2"/>')
 # Feux blancs à gauche (avant), rouges à droite (arrière).
 parts.append('<ellipse cx="25" cy="96" rx="7" ry="3" fill="#fff9ca" stroke="#a8a894"/><ellipse cx="1335" cy="96" rx="7" ry="3" fill="#ed3c43" stroke="#9b2732"/>')
 for x in [290,990]:parts.append(f'<path d="M{x} 32 L{x+20} 16 L{x+40} 30 M{x+20} 16 L{x+9} 7 H{x+32}" fill="none" stroke="#495a66" stroke-width="3"/><rect x="{x-3}" y="30" width="47" height="4" rx="2" fill="#77878f"/>')
 parts.append('</g>');rows.extend(parts)
svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{3*H}" viewBox="0 0 {W} {3*H}">'+''.join(rows)+'</svg>\n'
p=Path(__file__).resolve().parents[1]/'sources_assets/decor/infrastructure/trains787.svg';p.write_text(svg)
