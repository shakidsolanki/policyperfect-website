import sys
from PIL import Image,ImageDraw
n=sys.argv[2:];c=4;sh=Image.new('RGB',(c*330,-(-len(n)//c)*250),'#f1f6fd');d=ImageDraw.Draw(sh)
for i,k in enumerate(n):
    im=Image.open(f'out/{k}.png').convert('RGBA');im.thumbnail((320,240));p=(i%c*330,i//c*250);sh.paste(im,p,im);d.text((p[0]+4,p[1]+4),k,fill='red')
    s=im.copy();s.thumbnail((76,57));sh.paste(s,(p[0]+250,p[1]+190),s)
sh.save(sys.argv[1])
