import json,sys
P=json.load(open(f"src/plan_{sys.argv[1]}.json")); r=[]
for s in P["shots"]:
    if s["cam"] and s["lay"]=="full": r.append(s["o"]+s["n"]//2)
for b in P["beats"]:
    if b["k"] in("title","end"): r.append(b["a"]+(80 if b["k"]=="title" else 200))
    elif b["k"]!="name": r+=[(b["a"]+b["b"])//2,b["b"]-6]
print(json.dumps(sorted(set(r))) if len(sys.argv)<3 else " ".join(map(str,sorted(set(r)))))
