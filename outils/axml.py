import struct, sys
src, dst = sys.argv[1], sys.argv[2]
b = bytearray(open(src,'rb').read())
assert struct.unpack_from('<H', b, 0)[0] == 3
off = 8
t, hs, sz, cnt, scnt, flags, sstart, stystart = struct.unpack_from('<HHIIIIII', b, off)
assert t == 1
utf8 = bool(flags & 0x100)
offs = struct.unpack_from('<%dI' % cnt, b, off + hs)
def getstr(i):
    p = off + sstart + offs[i]
    if utf8:
        n = b[p]; p += 1
        if n & 0x80: p += 1
        n2 = b[p]; p += 1
        if n2 & 0x80: n2 = ((n2 & 0x7f) << 8) | b[p]; p += 1
        return b[p:p+n2].decode('utf8'), p, 'u8'
    n = struct.unpack_from('<H', b, p)[0]; p += 2
    return b[p:p+n*2].decode('utf-16le'), p, 'u16'
strs = [getstr(i)[0] for i in range(cnt)]
iCode = strs.index('versionCode'); iName = strs.index('versionName')
# walk chunks
p = off + sz
done = 0
while p < len(b):
    ct, chs, csz = struct.unpack_from('<HHI', b, p)
    if ct == 0x0102:
        ns, name, astart, asize, acount = struct.unpack_from('<IIHHH', b, p + 16)
        if strs[name] == 'manifest':
            for k in range(acount):
                a = p + 16 + astart + k * asize
                ans, aname, raw, tsize, res0, dtype, data = struct.unpack_from('<IIIHBBI', b, a)
                if aname == iCode:
                    print('versionCode', data, '->', sys.argv[4]); struct.pack_into('<I', b, a + 16, int(sys.argv[4])); done += 1
                if aname == iName:
                    s, sp, enc = getstr(raw); print('versionName', s)
                    assert len(s) == len(sys.argv[3]), s
                    new = sys.argv[3]
                    b[sp:sp+len(new)*(1 if enc=='u8' else 2)] = new.encode('utf8' if enc=='u8' else 'utf-16le'); done += 1
            break
    p += csz
assert done == 2
# 7.51 : « Désinstaller » depuis le tiroir d'applis. Android 9+ exige REQUEST_DELETE_PACKAGES ; la permission
# INJECT_EVENTS (réservée au système, jamais accordée ici) est remplacée par celle-ci dans la liste des chaînes.
REPL = {'android.permission.INJECT_EVENTS': 'android.permission.REQUEST_DELETE_PACKAGES'}
if not utf8 and any(k in strs for k in REPL):
    new_strs = [REPL.get(getstr(i)[0], getstr(i)[0]) for i in range(cnt)]  # relu : versionName déjà modifié
    data = bytearray(); new_offs = []
    for x in new_strs:
        new_offs.append(len(data)); data += struct.pack('<H', len(x)) + x.encode('utf-16le') + b'\0\0'
    while len(data) % 4: data += b'\0'
    assert scnt == 0 and sstart == hs + cnt * 4
    pool = bytearray(b[off:off + hs]) + struct.pack('<%dI' % cnt, *new_offs) + data
    struct.pack_into('<I', pool, 4, len(pool))
    b = bytearray(b[:off]) + pool + b[off + sz:]
    struct.pack_into('<I', b, 4, len(b))
    print('permission ajoutée : REQUEST_DELETE_PACKAGES')
# 8.41 : second service d'accessibilité « Accueil 2008 GT — barre du haut »
# (bande TYPE_ACCESSIBILITY_OVERLAY au-dessus de la barre système). Le
# service est une classe imbriquée publique statique de GpsDockInit
# (GpsDockInit$Barre841Service, dans GpsDockInit.java, seul fichier natif
# différent de la 7.66 : le garde-fou du workflow passe sans le modifier,
# aucun Barre841Service.java séparé). Android déclare/instancie un service
# imbriqué par ce nom binaire complet, $ compris, dans le manifeste.
# Le manifeste de base déclare déjà CanReader (lecture ordinateur de bord)
# avec sa config res/xml/can_reader.xml : on clone exactement son
# sous-arbre <service> (permission BIND_ACCESSIBILITY_SERVICE, intent-filter
# android.accessibilityservice.AccessibilityService, meta-data config
# 0x7f030000 réutilisée) en ne changeant que name et label, ajoutés à la
# fin du pool de chaînes. CanReader reste intact. Idempotent : si le
# service imbriqué est déjà déclaré, on ne touche à rien ; si un manifeste
# déjà patché avec l'ancien nom de premier niveau repasse ici, on renomme
# seulement la chaîne (le clone et la permission existent déjà).
BARRE841 = 'fr.gtline.accueil2008.GpsDockInit$Barre841Service'
BARRE841_ANCIEN = 'fr.gtline.accueil2008.Barre841Service'
BARRE841_LABEL = 'Accueil 2008 GT \u2014 barre du haut'
if not utf8 and BARRE841 not in strs:
    # Relire les chaînes courantes (versionName et permission déjà modifiés),
    # ajouter les deux nouvelles, reconstruire le pool.
    cur = [getstr(i)[0] if False else None for i in range(cnt)]
    # getstr lit l'ancien pool : relire depuis b actuel
    off2 = 8
    t2, hs2, sz2, cnt2, scnt2, flags2, sstart2, sty2 = struct.unpack_from('<HHIIIIII', b, off2)
    offs2 = struct.unpack_from('<%dI' % cnt2, b, off2 + hs2)
    def getstr2(i):
        pp = off2 + sstart2 + offs2[i]
        n = struct.unpack_from('<H', b, pp)[0]; pp += 2
        return b[pp:pp+n*2].decode('utf-16le')
    cur = [getstr2(i) for i in range(cnt2)]
    assert 'fr.gtline.accueil2008.CanReader' in cur
    migration841 = BARRE841_ANCIEN in cur
    if migration841:
        i_name841 = cur.index(BARRE841_ANCIEN); cur[i_name841] = BARRE841
        i_label841 = cur.index(BARRE841_LABEL)
        i_wss841 = cur.index('android.permission.WRITE_SECURE_SETTINGS')
    else:
        i_name841 = len(cur); cur.append(BARRE841)
        i_label841 = len(cur); cur.append(BARRE841_LABEL)
        i_wss841 = len(cur); cur.append('android.permission.WRITE_SECURE_SETTINGS')
    data = bytearray(); new_offs = []
    for x in cur:
        new_offs.append(len(data)); data += struct.pack('<H', len(x)) + x.encode('utf-16le') + b'\0\0'
    while len(data) % 4: data += b'\0'
    pool = bytearray(b[off2:off2 + hs2]) + struct.pack('<%dI' % len(cur), *new_offs) + data
    struct.pack_into('<I', pool, 4, len(pool))
    struct.pack_into('<I', pool, 8, len(cur))  # stringCount
    struct.pack_into('<I', pool, 20, hs2 + len(cur) * 4)  # stringsStart suit la table d'offsets
    b = bytearray(b[:off2]) + pool + b[off2 + sz2:]
    struct.pack_into('<I', b, 4, len(b))
    if migration841:
        print('service accessibilité renommé : GpsDockInit$Barre841Service (imbriqué)')
    else:
        # Trouver le sous-arbre du service CanReader et la fin de <application>.
        idx = {name: i for i, name in enumerate(cur)}
        p = off2 + len(pool); depth = 0; svc_start = svc_end = app_end = None; svc_depth = None
        while p < len(b):
            ct, chs, csz = struct.unpack_from('<HHI', b, p)
            if csz <= 0: break
            if ct == 0x0102:
                ns, name, astart, asize, acount = struct.unpack_from('<IIHHH', b, p + 16)
                if cur[name] == 'service' and svc_start is None:
                    # vérifier que c'est CanReader (attribut name)
                    for k in range(acount):
                        a = p + 16 + astart + k * asize
                        ans, aname, raw, tsize, res0, dtype, val = struct.unpack_from('<IIIHBBI', b, a)
                        if cur[aname] == 'name' and raw != 0xffffffff and cur[raw].endswith('.CanReader'):
                            svc_start = p; svc_depth = depth
                depth += 1
            elif ct == 0x0103:
                depth -= 1
                ns, name = struct.unpack_from('<II', b, p + 16)
                if svc_start is not None and svc_end is None and depth == svc_depth and cur[name] == 'service':
                    svc_end = p + csz
                if cur[name] == 'application' and app_end is None:
                    app_end = p
            p += csz
        assert svc_start is not None and svc_end is not None and app_end is not None
        clone = bytearray(b[svc_start:svc_end])
        # Patcher name/label du premier élément <service> du clone.
        ns, name, astart, asize, acount = struct.unpack_from('<IIHHH', clone, 16)
        assert cur[name] == 'service'
        patched = 0
        for k in range(acount):
            a = 16 + astart + k * asize
            ans, aname, raw, tsize, res0, dtype, val = struct.unpack_from('<IIIHBBI', clone, a)
            if cur[aname] == 'name':
                struct.pack_into('<I', clone, a + 8, i_name841)
                struct.pack_into('<I', clone, a + 16, i_name841); patched += 1
            if cur[aname] == 'label':
                struct.pack_into('<I', clone, a + 8, i_label841)
                struct.pack_into('<I', clone, a + 16, i_label841); patched += 1
        assert patched == 2
        # 8.41 : déclarer WRITE_SECURE_SETTINGS (permission signature, jamais
        # accordée toute seule) pour qu'un unique ADB « pm grant » permette
        # ensuite à l'application d'écrire policy_control elle-même.
        perm = None; p = off2 + len(pool)
        while p < len(b):
            ct, chs, csz = struct.unpack_from('<HHI', b, p)
            if csz <= 0: break
            if ct == 0x0102:
                ns, name, astart, asize, acount = struct.unpack_from('<IIHHH', b, p + 16)
                if cur[name] == 'uses-permission' and acount == 1 and perm is None:
                    perm = bytearray(b[p:p + csz + 24])  # start + end
                    a = 16 + astart
                    struct.pack_into('<I', perm, a + 8, i_wss841)
                    struct.pack_into('<I', perm, a + 16, i_wss841)
            if ct == 0x0102 and cur[struct.unpack_from('<I', b, p + 20)[0]] == 'application':
                app_start = p; break
            p += csz
        assert perm is not None
        # app_start/app_end sont des positions dans b AVANT insertion :
        # ne pas décaler app_end de len(perm) dans les tranches de b
        # d'origine, sinon le clone part après </application></manifest>
        # (run #84 : aapt rejette le manifeste au pas métadonnées).
        b = bytearray(b[:app_start]) + perm + bytearray(b[app_start:app_end]) + clone + bytearray(b[app_end:])
        struct.pack_into('<I', b, 4, len(b))
        print('service accessibilité ajouté : GpsDockInit$Barre841Service (barre du haut)')
open(dst,'wb').write(b)
