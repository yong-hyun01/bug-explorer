# app.html + templates.js + species.js -> index.html
import pathlib
root = pathlib.Path(__file__).parent
app = (root / 'app.html').read_text(encoding='utf-8')
data = (root / 'templates.js').read_text(encoding='utf-8') + '\n' + (root / 'species.js').read_text(encoding='utf-8')
assert '/*__BUGS_DATA__*/' in app
(root / 'bugs-data.js').write_text(data, encoding='utf-8')
photos = (root / 'photos.json').read_text(encoding='utf-8') if (root / 'photos.json').exists() else '{}'
import json as _j
ph = {k: v for k, v in _j.loads(photos).items() if v}
sprites = (root / 'hero' / 'hero-b-sprites.js').read_text(encoding='utf-8')
assert '/*__HERO_SPRITES__*/' in app
world = (root / 'hero' / 'world-art.js').read_text(encoding='utf-8')
assert '/*__WORLD_ART__*/' in app
import base64 as _b64
species_art = {p.stem: 'data:image/webp;base64,' + _b64.b64encode(p.read_bytes()).decode('ascii') for p in sorted((root / 'art' / 'species').glob('*.webp'))}
assert '/*__SPECIES_ART__*/' in app
species_js = 'const SPECIES_ART = ' + _j.dumps(species_art, separators=(',', ':')) + ';'
html = app.replace('/*__BUGS_DATA__*/', data).replace('/*__PHOTOS__*/{}', _j.dumps(ph, ensure_ascii=False)).replace('/*__HERO_SPRITES__*/', sprites).replace('/*__WORLD_ART__*/', world).replace('/*__SPECIES_ART__*/', species_js)
(root / 'index.html').write_text(html, encoding='utf-8')
print('built index.html', len(app) + len(data), 'bytes')
