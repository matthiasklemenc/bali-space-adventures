import sys
from sheetlib import load, components
a=load(sys.argv[1], len(sys.argv)>2 and sys.argv[2]=='green')
boxes,_=components(a)
for i,b in enumerate(boxes,1): print(i, b['x'],b['y'],b['w'],b['h'])
