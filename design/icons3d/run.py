import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from kit import *
import importlib
mods=sys.argv[1].split(',');q=sys.argv[2];FN={}
for m in mods:FN.update(importlib.import_module(m).FN)
VIEW={}
for m in mods:VIEW.update(getattr(importlib.import_module(m),'VIEW',{}))
for n in(sys.argv[3:] or FN):
    t=time.time();new();FN[n]();v=VIEW.get(n,{})
    shoot(f'out/{n}.png',(320,240) if q=='s' else(1280,1040) if n=='hero' else(560,420),24 if q=='s' else 110,**v);print('OK',n,round(time.time()-t,1),flush=True)
