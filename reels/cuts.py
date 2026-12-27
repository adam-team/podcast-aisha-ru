import json,glob,numpy as np
E=np.load('reels/env.npy').astype(int)
W=[w for w in json.load(open("scribe_1256.json"))["words"] if w["type"]=="word"]
for f in sorted(glob.glob('reels/plans/*.json')):
    p=json.load(open(f))
    for r in p['runs']:
        for nm,t in(('in',r['m']),('out',r['m']+r['n']/25)):
            v=int(E[int(t*100)-1:int(t*100)+2].max())
            if v>66:
                near=[f"{w['text']}|{w['start']:.2f}-{w['end']:.2f}" for w in W if abs(w['start']-t)<.6 or abs(w['end']-t)<.6]
                print(p['id'],nm,round(t,2),v,' '.join(near),'E',list(E[int(t*100)-20:int(t*100)+21:4]))
