"""python scripts/optimize.py /caminho/das/fotos — requer Pillow."""
from pathlib import Path
from PIL import Image, ImageOps, ImageCms
from io import BytesIO
import sys, json
source = Path(sys.argv[1])
target = Path(__file__).resolve().parents[1] / 'assets/photos'
target.mkdir(parents=True, exist_ok=True)
report=[]
for f in sorted(source.glob('fotos_*.jpg')):
    im=ImageOps.exif_transpose(Image.open(f))
    if im.info.get('icc_profile'):
        im=ImageCms.profileToProfile(im,ImageCms.ImageCmsProfile(BytesIO(im.info['icc_profile'])),ImageCms.createProfile('sRGB'),outputMode='RGB')
    else: im=im.convert('RGB')
    item={'original':f.name,'width':im.width,'height':im.height,'originalBytes':f.stat().st_size,'variants':[]}
    for width in [480,960,1600,2400]:
        height=round(im.height*width/im.width)
        out=target/f'{f.stem}-{width}.webp'
        im.resize((width,height),Image.Resampling.LANCZOS).save(out,'WEBP',quality=84 if width<2400 else 88,method=6)
        item['variants'].append({'file':out.name,'bytes':out.stat().st_size,'width':width,'height':height})
    report.append(item)
(Path(__file__).resolve().parents[1]/'docs/image-sizes.json').write_text(json.dumps(report,indent=2))
print(f'{len(report)} fotografias; {sum(v["bytes"] for i in report for v in i["variants"]):,} bytes em WebP')
