import json,sys,subprocess,os
P=json.load(open("src/plan.json")); ps=[f"v_{a}-{b}.mp4" for a,b in P["chunks"]]
open("l.txt","w").write("".join(f"file 'pieces/{p}'\n" for p in ps)); assert all(os.path.exists("pieces/"+p) for p in ps)
subprocess.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","l.txt","-i","master.flac","-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","320k","-movflags","+faststart","-metadata","title=Подкаст Айши Аятхановны","full.mp4"],check=True)
r=subprocess.run(["ffprobe","-v","error","-count_packets","-show_entries","stream=codec_type,nb_read_packets,duration,bit_rate,width,height,r_frame_rate","-of","json","full.mp4"],capture_output=True,text=True).stdout; print(r)
v=[s for s in json.loads(r)["streams"] if s["codec_type"]=="video"][0]; assert int(v["nb_read_packets"])==P["frames"],(v,P["frames"])
