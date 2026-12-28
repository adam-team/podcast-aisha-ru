import json,sys
P=json.load(open(f"src/plan_{sys.argv[1]}.json")); r=[]
for c in P["caps"][::3]: r.append(int((c["b"]-.12)*25))
for b in P["beats"]:
    if b["k"] in("title","end"): r.append(b["a"]+(80 if b["k"]=="title" else 200))
    elif b["k"]!="name": r.append(b["b"]-6)
print(json.dumps(sorted(set(r))) if len(sys.argv)<3 else " ".join(map(str,sorted(set(r)))))
