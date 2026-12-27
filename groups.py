import json,sys
P=json.load(open("src/plan.json")); 
if sys.argv[1]=="need":
    a,b=map(int,sys.argv[2].split("-")); print(" ".join(["logo.png"]+[v["id"]+".mov" for v in P["ov"] if v["o"]<b and v["o"]+v["n"]>a]))
else:
    n=int(sys.argv[2]); G=[[0,[]] for _ in range(n)]
    for v in sorted(P["ov"],key=lambda v:-v["n"]): g=min(G,key=lambda g:g[0]); g[0]+=v["n"]*(1.6 if v["comp"] in("Banner","Outro","Insert") else 1); g[1].append(v["id"])
    print(" ".join(G[int(sys.argv[1])][1]))
