"""Build the static exhibition with Python 3. No network or installed dependencies required."""
import base64, json, shutil
from pathlib import Path
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('--single',help='Also build an offline HTML file here.')
options=parser.parse_args()
base=Path(__file__).resolve().parent
src=base/'src'
assets=src/'assets'
dist=base/'dist'
media=dist/'media'
media.mkdir(parents=True,exist_ok=True)
def uri(f):
    mime={'woff2':'font/woff2','webp':'image/webp','jpg':'image/jpeg'}[f.suffix[1:]]
    return 'data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode('ascii')
def read(s):return (src/s).read_text(encoding='utf-8')
def take(s):return (assets/s).read_text(encoding='utf-8-sig')
text='\n'.join(read(f+'.js') for f in ('exhibit','threeviews','interact','start'))
notices='\n'.join(take(f) for f in ('THREE.txt','en.ofl','LX.ofl')).replace('-->','-- >')
keys=[p for p in sorted(assets.iterdir()) if p.suffix in ('.jpg','.webp')]
for f in keys+list(assets.glob('*.woff2')):shutil.copyfile(f,media/f.name)
def build(single, prefix="media/"):
    resolve=uri if single else (lambda p:prefix+p.name)
    images={f.stem:resolve(f) for f in keys}
    css=read('layout.css').replace('@BRUSH@',resolve(assets/'brush.woff2')).replace('@TYPE@',resolve(assets/'type.woff2'))
    page=read('shell.html').replace('@@CSS@@',css).replace('@@IMAGES@@',json.dumps(images)).replace('@@LIBRARY@@',take('three.min.js')).replace('@@DEM@@',take('heights.json')).replace('@@SRC@@',take('sources.json')).replace('@@SCRIPT@@',text).replace('@@NOTICE@@',notices)
    if not single:
        page=page.replace('<title>', f'<link rel="preload" href="{prefix}cover.webp" as="image" fetchpriority="high"><title>',1)
    assert '@@' not in page
    return page
(dist/'index.html').write_text(build(False),encoding='utf-8')
# Also keep a direct entry point for GitHub Pages on the main branch.
(base/'index.html').write_text(build(False, 'dist/media/'),encoding='utf-8')
if options.single:Path(options.single).write_text(build(True),encoding='utf-8')
