"""Matte skin: tame shine and soften wrinkles; eyes, brows, lips, hair and pores stay."""
import cv2, numpy as np, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
KEEP=[[33,246,161,160,159,158,157,173,133,155,154,153,145,144,163,7],[263,466,388,387,386,385,384,398,362,382,381,380,374,373,390,249],
      [70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276],
      [61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146]]
GROW=[13,13,9,9,11]
def tracker(video=True, model="face_landmarker.task"):
    return vision.FaceLandmarker.create_from_options(vision.FaceLandmarkerOptions(base_options=BaseOptions(model_asset_path=model),
        running_mode=vision.RunningMode.VIDEO if video else vision.RunningMode.IMAGE, num_faces=1))
def landmarks(det,rgb,ms=None):
    im=mp.Image(image_format=mp.ImageFormat.SRGB,data=np.ascontiguousarray(rgb))
    r=det.detect(im) if ms is None else det.detect_for_video(im,ms)
    if not r.face_landmarks: return None
    h,w=rgb.shape[:2]; return np.array([[p.x*w,p.y*h] for p in r.face_landmarks[0]],np.float32)
def G(x,s): return cv2.GaussianBlur(x,(0,0),s)
def retouch(rgb,pts,shine=.62,lines=.55,k=None,tone=None):
    """k (face scale) and tone (skin median) come smoothed from the caller so nothing flickers"""
    x0,y0=np.maximum(pts.min(0)-70,0).astype(int); x1,y1=(pts.max(0)+70).astype(int); x1=min(x1,rgb.shape[1]); y1=min(y1,rgb.shape[0])
    roi=rgb[y0:y1,x0:x1]; p=pts-[x0,y0]; k=k or (pts[:,0].max()-pts[:,0].min())/480; pad=0
    lab=cv2.cvtColor(roi.astype(np.float32)/255,cv2.COLOR_RGB2LAB); L=lab[...,0]
    m=np.zeros(L.shape,np.float32); cv2.fillPoly(m,[p[OVAL].round().astype(np.int32)],1.)
    for ids,g in zip(KEEP,GROW):
        z=np.zeros(L.shape,np.uint8); cv2.fillPoly(z,[cv2.convexHull(p[ids].round().astype(np.int32))],1)
        r=int(round(g*k))*2+1; m[cv2.dilate(z,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(r,r)))>0]=0
    core=m>.5; med=np.median(lab[core],0)
    if tone is not None: tone[:]=[med] if not tone else [tone[0]*.9+med*.1]; med=tone[0]
    d=np.sqrt(((lab[...,1]-med[1])/15)**2+((lab[...,2]-med[2])/17)**2+(np.minimum(L-med[0],0)/34)**2)
    m*=np.clip(1.9-d,0,1); m=G(m,7*k)
    w=m+1e-4; mb=lambda x,s: G(x*w,s)/G(w,s)
    # wrinkles: the band between pores and face shape, dark creases more than bright ridges
    band=mb(L,2.4*k)-mb(L,17*k); L1=L-m*lines*np.where(band<0,band,band*.75)
    # shine: whatever rises above the surrounding skin tone
    ref=mb(L1,75*k); h=L1-ref-1.5; h=np.where(h>0,h*h/(h+4),0); h=G(h,1.5*k)
    L2=L1-m*shine*h; t=(m*np.clip(h/14,0,.6))[...,None]
    ab=lab[...,1:]; ref_ab=np.dstack([mb(ab[...,i],40*k) for i in (0,1)]); ab=ab*(1-t)+ref_ab*t
    out=cv2.cvtColor(np.dstack([L2,ab]).astype(np.float32),cv2.COLOR_LAB2RGB); out=np.clip(out*255+.5,0,255).astype(np.uint8)
    res=rgb.copy(); mm=np.clip(m*4,0,1)[...,None]; res[y0:y1,x0:x1]=(roi*(1-mm)+out*mm+.5).astype(np.uint8); return res
