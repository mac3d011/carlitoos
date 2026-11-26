# Recorta o fundo da foto de uma peça. Uso: python recorte.py entrada.jpg saida.png
import sys
from PIL import Image, ImageOps
from rembg import remove, new_session

ent, sai = sys.argv[1], sys.argv[2]
im = ImageOps.exif_transpose(Image.open(ent)).convert('RGBA')
im.thumbnail((1400, 1400))
sessao = new_session('isnet-general-use')
out = remove(im, session=sessao, post_process_mask=True)
caixa = out.getchannel('A').point(lambda a: 255 if a > 20 else 0).getbbox()
if caixa:
    out = out.crop(caixa)
out.thumbnail((900, 900))
out.save(sai)
