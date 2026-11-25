import sys, json, base64, argparse, re, pathlib, time
import numpy as np
import cv2

MODNET_VERSION = "modnet-local-0.9.24"
GRABCUT_VERSION = "grabcut-local-0.9.18"


def hex_color(value):
    m = re.fullmatch(r"#?([0-9a-fA-F]{6})", value or "ffffff")
    if not m:
        return (255, 255, 255)
    h = m.group(1)
    return tuple(int(h[i:i+2], 16) for i in (4, 2, 0))


def clamp(v, a, b):
    return max(a, min(b, v))


def parse_face(raw):
    if not raw:
        return None
    try:
        f = json.loads(raw)
        return {k: float(f[k]) for k in ("x", "y", "width", "height")}
    except Exception:
        return None


def build_mask(img, face):
    # Conservative portrait prior is retained exclusively for the GrabCut fallback.
    h, w = img.shape[:2]
    mask = np.full((h, w), cv2.GC_PR_BGD, np.uint8)
    b = max(4, int(min(w, h) * 0.025))
    mask[:b, :] = cv2.GC_BGD; mask[-b:, :] = cv2.GC_BGD
    mask[:, :b] = cv2.GC_BGD; mask[:, -b:] = cv2.GC_BGD
    if not face:
        left, right = int(w*.20), int(w*.80)
        top, bottom = int(h*.05), int(h*.98)
        mask[top:bottom, left:right] = cv2.GC_PR_FGD
        cv2.ellipse(mask, (w//2, int(h*.54)), (int(w*.28), int(h*.44)), 0, 0, 360, cv2.GC_FGD, -1)
        return mask, None
    fx = int(clamp(face['x'],0,1)*w); fy = int(clamp(face['y'],0,1)*h)
    fw = int(clamp(face['width'],.01,1)*w); fh = int(clamp(face['height'],.01,1)*h)
    cx = fx + fw*.5
    head_center=(int(cx),int(fy+fh*.5)); head_axes=(max(6,int(fw*.62)),max(8,int(fh*.74)))
    head=np.zeros((h,w),np.uint8); cv2.ellipse(head,head_center,head_axes,0,0,360,255,-1)
    torso_top=int(fy+fh*.55); tl=int(cx-fw*.78); tr=int(cx+fw*.78); bl=int(cx-fw*1.18); br=int(cx+fw*1.18)
    torso=np.zeros((h,w),np.uint8); pts=np.array([[tl,torso_top],[tr,torso_top],[br,h-b],[bl,h-b]],np.int32); cv2.fillPoly(torso,[pts],255)
    silhouette=cv2.bitwise_or(head,torso)
    soft=cv2.GaussianBlur(silhouette,(0,0),sigmaX=max(1.2,min(w,h)*.006))
    mask[(silhouette==0)&(mask!=cv2.GC_BGD)]=cv2.GC_PR_BGD; mask[soft>10]=cv2.GC_PR_FGD
    x1=max(b,int(fx+fw*.18)); x2=min(w-b,int(fx+fw*.82)); y1=max(b,int(fy+fh*.10)); y2=min(h-b,int(fy+fh*.88))
    if x2>x1 and y2>y1: mask[y1:y2,x1:x2]=cv2.GC_FGD
    ct=min(h-b-2,int(fy+fh*.72)); cl=max(b+2,int(cx-fw*.42)); cr=min(w-b-2,int(cx+fw*.42))
    if cr>cl and h-b-ct>4: mask[ct:h-b,cl:cr]=cv2.GC_FGD
    core=np.zeros((h,w),np.uint8); cv2.ellipse(core,head_center,(max(4,int(fw*.52)),max(6,int(fh*.60))),0,0,360,255,-1); mask[core>0]=cv2.GC_FGD
    return mask,silhouette


def refine_alpha(alpha,silhouette,face=None):
    if silhouette is None: return alpha
    allowed=cv2.dilate(silhouette,np.ones((9,9),np.uint8),iterations=1)
    alpha=np.where(allowed>0,alpha,0).astype(np.uint8)
    alpha=cv2.morphologyEx(alpha,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); alpha=cv2.medianBlur(alpha,3); alpha=cv2.morphologyEx(alpha,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8),iterations=1)
    binary=(alpha>32).astype(np.uint8)
    if face is not None and binary.any():
        h,w=binary.shape; fx=int(clamp(face['x'],0,1)*w); fy=int(clamp(face['y'],0,1)*h); fw=int(clamp(face['width'],.01,1)*w); fh=int(clamp(face['height'],.01,1)*h)
        sx=int(clamp(fx+fw*.5,0,w-1)); sy=int(clamp(fy+fh*.45,0,h-1)); n,labels,stats,_=cv2.connectedComponentsWithStats(binary,8); label=int(labels[sy,sx])
        if label==0: label=1+int(np.argmax(stats[1:,cv2.CC_STAT_AREA])) if n>1 else 0
        if label>0: alpha=np.where(labels==label,alpha,0).astype(np.uint8)
    soft=cv2.GaussianBlur(allowed,(0,0),sigmaX=1.2)
    return ((alpha.astype(np.float32)*(soft.astype(np.float32)/255.0))).clip(0,255).astype(np.uint8)


def segmentation_metrics(alpha, silhouette=None, neural=False):
    fg=alpha>32; coverage=float(fg.mean()); soft=float(((alpha>0)&(alpha<224)).mean())
    if neural:
        # Neural matte telemetry is descriptive; it is not a certification.
        edge_quality=max(0.0,1.0-min(1.0,soft/.22))
        coverage_quality=1.0 if .08<=coverage<=.78 else max(0.0,1.0-abs(coverage-.40)/.40)
        score=round((edge_quality*.55+coverage_quality*.45)*100)
        return {"coverage":round(coverage,4),"softEdgeRatio":round(soft,4),"qualityScore":score,"qualityStatus":"READY" if score>=75 else "CHECK","heuristic":False,"reviewRequired":True,"reviewReasons":["Neural matte generated locally; visual review is recommended before printing."],"qualityScoreMeaning":"Neural-matte telemetry only; not a print-rule or identity certification."}
    if silhouette is None: return {"coverage":round(coverage,4),"outsidePriorRatio":None,"softEdgeRatio":round(soft,4),"qualityScore":None,"qualityStatus":"CHECK"}
    allowed=cv2.dilate(silhouette,np.ones((9,9),np.uint8),iterations=1)>0; outside=float((fg&~allowed).mean())
    leakage=max(0,1-min(1,outside/.01)); edge=max(0,1-min(1,soft/.18)); cov=1 if .10<=coverage<=.70 else max(0,1-abs(coverage-.40)/.40)
    raw=round((leakage*.5+edge*.25+cov*.25)*100); reasons=["Classical GrabCut result requires visual review."]
    if outside>.005: reasons.append("Foreground extends beyond the portrait prior.")
    if soft>.12: reasons.append("Large soft-edge region detected.")
    if not (.10<=coverage<=.70): reasons.append("Foreground coverage is outside the expected portrait range.")
    return {"coverage":round(coverage,4),"outsidePriorRatio":round(outside,4),"softEdgeRatio":round(soft,4),"qualityScore":min(79,raw),"rawHeuristicScore":raw,"qualityStatus":"CHECK","heuristic":True,"reviewRequired":True,"reviewReasons":reasons,"qualityScoreMeaning":"Classical-segmentation telemetry only; not a matte-quality certification."}


def decontaminate_edge_colors(img, alpha, strength=0.5):
    """Estimate and remove original-background color from soft subject edges."""
    strength=float(clamp(float(strength),0.0,1.0))
    if strength <= 0:
        return img
    original_h,original_w=img.shape[:2]
    work=img; work_alpha=alpha
    max_side=max(original_h,original_w)
    if max_side>2400:
        scale=2400/max_side
        size=(max(1,int(original_w*scale)),max(1,int(original_h*scale)))
        work=cv2.resize(img,size,interpolation=cv2.INTER_AREA)
        work_alpha=cv2.resize(alpha,size,interpolation=cv2.INTER_AREA)
    known_background=work_alpha<=8
    if not known_background.any():
        return img
    transform_input=np.where(known_background,0,255).astype(np.uint8)
    _,labels=cv2.distanceTransformWithLabels(transform_input,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)
    max_label=int(labels.max())
    if max_label<=0:
        return img
    background_labels=labels[known_background]
    background_colors=work[known_background].astype(np.float32)
    color_lut=np.zeros((max_label+1,3),np.float32)
    color_lut[background_labels]=background_colors
    nearest_background=color_lut[labels]
    a=work_alpha.astype(np.float32)/255.0
    edge=(a>0.02)&(a<0.98)
    # Inverse compositing becomes unstable at near-zero alpha, so taper the
    # correction in that region and leave opaque subject pixels untouched.
    confidence=np.clip((a-0.06)/0.42,0.0,1.0)
    stable_alpha=np.maximum(a,0.16)[...,None]
    correction=(work.astype(np.float32)-(1.0-a[...,None])*nearest_background)/stable_alpha
    correction=np.clip(correction,0,255)
    amount=(strength*confidence*edge).astype(np.float32)[...,None]
    cleaned=work.astype(np.float32)*(1.0-amount)+correction*amount
    cleaned=cleaned.clip(0,255).astype(np.uint8)
    if cleaned.shape[:2]!=(original_h,original_w):
        cleaned=cv2.resize(cleaned,(original_w,original_h),interpolation=cv2.INTER_LINEAR)
    return cleaned


def composite_images(img, alpha, color, edge_cleanup=0.5):
    foreground=decontaminate_edge_colors(img,alpha,edge_cleanup)
    rgba=cv2.cvtColor(foreground,cv2.COLOR_BGR2BGRA); rgba[:,:,3]=alpha
    ok,t=cv2.imencode('.png',rgba,[cv2.IMWRITE_PNG_COMPRESSION,3])
    if not ok: raise RuntimeError('Could not encode transparent processed image.')
    bg=np.empty_like(img); bg[:]=hex_color(color); a=(alpha.astype(np.float32)/255.0)[...,None]
    comp=(foreground.astype(np.float32)*a+bg.astype(np.float32)*(1-a)).clip(0,255).astype(np.uint8)
    ok,c=cv2.imencode('.png',comp,[cv2.IMWRITE_PNG_COMPRESSION,3])
    if not ok: raise RuntimeError('Could not encode composited image.')
    return t.tobytes(),c.tobytes()


def neural_matting(img, model_path, max_side=None):
    from modnet_matting import choose_processing_profile, predict
    profile=choose_processing_profile()
    effective_max_side=min(int(max_side),profile['max_side']) if max_side else profile['max_side']
    work=img
    h,w=img.shape[:2]
    if max(h,w)>effective_max_side:
        scale=effective_max_side/max(h,w); work=cv2.resize(img,(max(1,int(w*scale)),max(1,int(h*scale))),interpolation=cv2.INTER_AREA)
    matte,inference_shape=predict(work,model_path,input_size=profile['input_size'],cpu_threads=profile['cpu_threads'])
    alpha=(matte*255.0).clip(0,255).astype(np.uint8)
    if alpha.shape[:2]!=img.shape[:2]: alpha=cv2.resize(alpha,(w,h),interpolation=cv2.INTER_LINEAR)
    # Keep faint uncertain pixels transparent, but preserve hair/edge translucency.
    alpha=np.where(alpha<18,0,alpha).astype(np.uint8)
    report={
        'tier':profile['tier'],
        'inputTarget':profile['input_size'],
        'inferenceSize':{'width':inference_shape[1],'height':inference_shape[0]},
        'cpuThreads':profile['cpu_threads'],
        'logicalCores':profile['logical_cores'],
        'availableMemoryGiB':profile['available_memory_gib'],
        'executionProvider':profile['execution_provider'],
        'sourceMaxSide':effective_max_side,
    }
    return alpha,report


def protect_subject_core(alpha, face):
    """Keep a narrow, face-anchored neck/chest core from being cut as background."""
    if not face:
        return alpha, False
    h,w=alpha.shape[:2]
    fx=int(clamp(face['x'],0,1)*w); fy=int(clamp(face['y'],0,1)*h)
    fw=max(1,int(clamp(face['width'],.01,1)*w)); fh=max(1,int(clamp(face['height'],.01,1)*h))
    cx=int(clamp(fx+fw*.5,0,w-1))
    top=int(clamp(fy+fh*.94,0,h-1))
    bottom=h-1
    top_half=max(2,int(fw*.38)); bottom_half=max(top_half,int(fw*.95))
    points=np.array([[cx-top_half,top],[cx+top_half,top],[cx+bottom_half,bottom],[cx-bottom_half,bottom]],np.int32)
    core=np.zeros((h,w),np.uint8); cv2.fillPoly(core,[points],255)
    inset=max(2,int(min(h,w)*.008)); kernel_size=max(3,inset*2+1)
    core=cv2.erode(core,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(kernel_size,kernel_size)),iterations=1)
    feather=max(1.0,min(h,w)*.003)
    protection=cv2.GaussianBlur(core,(0,0),sigmaX=feather)
    protected=np.maximum(alpha,protection).astype(np.uint8)
    return protected, bool(np.any(protection>0))


def apply_manual_matte_edits(alpha, strokes):
    """Apply operator restore/erase brush strokes to the alpha matte."""
    if not isinstance(strokes,list) or not strokes:
        return alpha,0
    h,w=alpha.shape[:2]; short_side=min(h,w); result=alpha.copy(); applied=0
    for stroke in strokes[:200]:
        if not isinstance(stroke,dict) or stroke.get('mode') not in ('restore','erase'):
            continue
        points=stroke.get('points')
        if not isinstance(points,list) or not points:
            continue
        radius=float(clamp(float(stroke.get('radius',.02)),.002,.20))
        thickness=max(1,int(round(radius*short_side*2)))
        coords=[]
        for point in points[:2000]:
            if not isinstance(point,(list,tuple)) or len(point)!=2:
                continue
            x=int(round(clamp(float(point[0]),0,1)*(w-1)))
            y=int(round(clamp(float(point[1]),0,1)*(h-1)))
            coords.append((x,y))
        if not coords:
            continue
        brush=np.zeros((h,w),np.uint8)
        if len(coords)==1:
            cv2.circle(brush,coords[0],max(1,thickness//2),255,-1,cv2.LINE_AA)
        else:
            cv2.polylines(brush,[np.asarray(coords,np.int32)],False,255,thickness,cv2.LINE_AA)
            cap=max(1,thickness//2)
            cv2.circle(brush,coords[0],cap,255,-1,cv2.LINE_AA)
            cv2.circle(brush,coords[-1],cap,255,-1,cv2.LINE_AA)
        if stroke['mode']=='restore':
            result=np.maximum(result,brush)
        else:
            result=(result.astype(np.float32)*(1.0-brush.astype(np.float32)/255.0)).clip(0,255).astype(np.uint8)
        applied+=1
    return result,applied


def grabcut(img,face,max_side=1000,iterations=3):
    h,w=img.shape[:2]
    if max(h,w)>max_side:
        scale=max_side/max(h,w); work=cv2.resize(img,(max(1,int(w*scale)),max(1,int(h*scale))),interpolation=cv2.INTER_AREA)
    else: work=img; scale=1
    mask,silhouette=build_mask(work,face); bgd=np.zeros((1,65),np.float64); fgd=np.zeros((1,65),np.float64)
    cv2.grabCut(work,mask,None,bgd,fgd,max(1,int(iterations)),cv2.GC_INIT_WITH_MASK)
    alpha=np.where((mask==cv2.GC_FGD)|(mask==cv2.GC_PR_FGD),255,0).astype(np.uint8); alpha=refine_alpha(alpha,silhouette,face)
    if work.shape[:2]!=img.shape[:2]: alpha=cv2.resize(alpha,(w,h),interpolation=cv2.INTER_LINEAR)
    return alpha, segmentation_metrics(alpha,cv2.resize(silhouette,(w,h),interpolation=cv2.INTER_NEAREST) if silhouette is not None else None,False)


def remove_background(data,face,color,max_side,iterations,model_path,engine="modnet",edge_cleanup=0.5,protect_core=True,matte_edits=None):
    arr=np.frombuffer(data,np.uint8); img=cv2.imdecode(arr,cv2.IMREAD_COLOR)
    if img is None: raise ValueError('Could not decode image.')
    requested_engine=engine if engine in ("modnet", "grabcut") else "modnet"
    neural_error=None; actual_engine=None; fallback=False; fallback_reason=None; processing_profile=None
    if requested_engine == "modnet":
        try:
            alpha,processing_profile=neural_matting(img,model_path,max_side=max_side); metrics=segmentation_metrics(alpha,None,True); actual_engine=MODNET_VERSION
        except Exception as exc:
            neural_error=str(exc); fallback=True; fallback_reason=f'MODNet unavailable or failed: {neural_error}'
    else:
        fallback=True; fallback_reason='Classical fallback was selected by the operator.'
    if actual_engine is None:
        alpha,metrics=grabcut(img,face,max_side=min(1000,max_side or 1000),iterations=iterations); actual_engine=GRABCUT_VERSION
    core_protection_applied=False
    if protect_core:
        alpha,core_protection_applied=protect_subject_core(alpha,face)
    if core_protection_applied:
        if actual_engine==MODNET_VERSION:
            metrics=segmentation_metrics(alpha,None,True)
        else:
            metrics['coverage']=round(float((alpha>32).mean()),4)
    alpha,manual_edits_applied=apply_manual_matte_edits(alpha,matte_edits or [])
    if manual_edits_applied:
        if actual_engine==MODNET_VERSION:
            metrics=segmentation_metrics(alpha,None,True)
        else:
            metrics['coverage']=round(float((alpha>32).mean()),4)
    edge_cleanup=float(clamp(float(edge_cleanup),0.0,1.0))
    t,c=composite_images(img,alpha,color,edge_cleanup)
    result={'ok':True,'mode':'white','foregroundCoverage':metrics.get('coverage'),'segmentationQuality':metrics,'processingProfile':processing_profile,'imageDataUrl':'data:image/png;base64,'+base64.b64encode(c).decode('ascii'),'transparentImageDataUrl':'data:image/png;base64,'+base64.b64encode(t).decode('ascii'),'processorVersion':actual_engine,'engine':'neural-local' if actual_engine==MODNET_VERSION else 'grabcut-fallback','requestedEngine':requested_engine,'edgeCleanup':edge_cleanup,'subjectCoreProtection':core_protection_applied,'manualEditsApplied':manual_edits_applied,'fallback':fallback,'fallbackReason':fallback_reason,'neuralModel': 'MODNet photographic' if actual_engine==MODNET_VERSION else None,'workMaxSide':processing_profile['sourceMaxSide'] if processing_profile else max_side,'iterations':iterations}
    return result


def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--input'); ap.add_argument('--output'); ap.add_argument('--mode',default='white'); ap.add_argument('--color',default='#ffffff'); ap.add_argument('--face'); ap.add_argument('--max-side',type=int); ap.add_argument('--iterations',type=int,default=3); ap.add_argument('--model'); ap.add_argument('--engine',choices=['modnet','grabcut'],default='modnet'); ap.add_argument('--edge-cleanup',type=float,default=0.5); ap.add_argument('--protect-subject-core',choices=['true','false'],default='true'); ap.add_argument('--matte-edits')
    args=ap.parse_args()
    if not args.input or not args.output: raise ValueError('Input and output paths are required.')
    data=pathlib.Path(args.input).read_bytes(); face=parse_face(args.face); started=time.time()
    requested_max_side=max(400,min(args.max_side,2400)) if args.max_side is not None else None
    matte_edits=json.loads(pathlib.Path(args.matte_edits).read_text(encoding='utf-8')) if args.matte_edits else []
    result=remove_background(data,face,args.color,requested_max_side,max(1,min(args.iterations,5)),args.model,args.engine,args.edge_cleanup,args.protect_subject_core=='true',matte_edits)
    result['ok']=True; result['mode']=args.mode; result['processingMs']=round((time.time()-started)*1000)
    pathlib.Path(args.output).write_text(json.dumps(result),encoding='utf-8')

if __name__=='__main__':
    try: main()
    except Exception as e:
        if '--output' in sys.argv:
            try: pathlib.Path(sys.argv[sys.argv.index('--output')+1]).write_text(json.dumps({'ok':False,'error':str(e),'processorVersion':'modnet-local-0.9.24'}),encoding='utf-8')
            except Exception: pass
        print(str(e),file=sys.stderr); sys.exit(1)
