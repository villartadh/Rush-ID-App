import sys, json, math

try:
    import cv2
    import numpy as np
except Exception as exc:
    print(json.dumps({"ok": False, "error": "OpenCV is not installed. Install it with: python -m pip install opencv-python", "detail": str(exc)}))
    sys.exit(0)

raw = sys.stdin.buffer.read()
if not raw:
    print(json.dumps({"ok": False, "error": "No image data received."}))
    sys.exit(0)


def norm_box(x, y, w, h, W, H):
    return {"x": x / W, "y": y / H, "width": w / W, "height": h / H}


def iou(a, b):
    ax1, ay1, ax2, ay2 = a[0], a[1], a[0] + a[2], a[1] + a[3]
    bx1, by1, bx2, by2 = b[0], b[1], b[0] + b[2], b[1] + b[3]
    ix1, iy1, ix2, iy2 = max(ax1, bx1), max(ay1, by1), min(ax2, bx2), min(ay2, by2)
    iw, ih = max(0, ix2 - ix1), max(0, iy2 - iy1)
    inter = iw * ih
    union = a[2] * a[3] + b[2] * b[3] - inter
    return inter / union if union else 0.0

try:
    data = np.frombuffer(raw, dtype=np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_GRAYSCALE)
    if image is None:
        raise ValueError("The image could not be decoded by OpenCV.")

    original_h, original_w = image.shape[:2]
    scale = min(1.0, 1200.0 / max(original_w, original_h))
    if scale < 1.0:
        work = cv2.resize(image, (max(1, round(original_w * scale)), max(1, round(original_h * scale))), interpolation=cv2.INTER_AREA)
    else:
        work = image

    # Preserve a few complementary versions. This helps ordinary portraits
    # where a single equalized image is too harsh for eye detection.
    equalized = cv2.equalizeHist(work)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(work)

    face_path = cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    face_cascade = cv2.CascadeClassifier(face_path)
    if face_cascade.empty():
        raise RuntimeError("OpenCV face cascade could not be loaded.")

    face_boxes = []
    for source in (work, equalized, clahe):
        for sf, mn in ((1.06, 5), (1.10, 6)):
            found = face_cascade.detectMultiScale(
                source, scaleFactor=sf, minNeighbors=mn,
                minSize=(int(max(40, source.shape[1] * 0.05)), int(max(40, source.shape[0] * 0.05))),
                flags=cv2.CASCADE_SCALE_IMAGE,
            )
            for b in found:
                b = tuple(map(int, b))
                if not any(iou(b, old) > 0.65 for old in face_boxes):
                    face_boxes.append(b)

    H, W = work.shape[:2]
    raw_candidates = []
    for x, y, fw, fh in face_boxes:
        area = (fw * fh) / (W * H)
        raw_candidates.append({**norm_box(x, y, fw, fh, W, H), "area": area})
    raw_candidates.sort(key=lambda f: f["area"], reverse=True)

    def box_tuple(f):
        return (f["x"], f["y"], f["width"], f["height"])

    # Cluster detections from different Haar passes. The clusters use pairwise union-find rather
    # than greedy assignment so slightly shifted detections can merge transitively.
    # The thresholds are deliberately conservative for group photos: two boxes
    # need meaningful overlap OR close centers plus similar scale.
    def should_cluster(a, b):
        acx = a["x"] + a["width"] / 2
        acy = a["y"] + a["height"] / 2
        bcx = b["x"] + b["width"] / 2
        bcy = b["y"] + b["height"] / 2
        overlap = iou(box_tuple(a), box_tuple(b))
        center_dist = math.hypot(acx - bcx, acy - bcy)
        max_dim = max(a["width"], a["height"], b["width"], b["height"], 1e-6)
        area_ratio = min(a["width"] * a["height"], b["width"] * b["height"]) / max(a["width"] * a["height"], b["width"] * b["height"], 1e-9)
        return overlap >= 0.10 or (center_dist <= max_dim * 0.95 and area_ratio >= 0.35)

    parent = list(range(len(raw_candidates)))
    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i
    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    for i in range(len(raw_candidates)):
        for j in range(i + 1, len(raw_candidates)):
            if should_cluster(raw_candidates[i], raw_candidates[j]):
                union(i, j)

    grouped = {}
    for idx, candidate in enumerate(raw_candidates):
        grouped.setdefault(find(idx), []).append(candidate)

    candidates = []
    for cluster in grouped.values():
        rep = max(cluster, key=lambda f: f["area"])
        candidates.append({**rep, "rawDetections": len(cluster)})
    candidates.sort(key=lambda f: f["area"], reverse=True)

    # Second-stage candidate consolidation for Haar false positives. Haar can
    # return multiple boxes for the same visible face, especially after image
    # variants are scanned. The goal is to merge only candidates that have
    # strong geometric evidence of representing the same face while retaining
    # genuinely separate people in group photos.
    def candidate_geometry(a, b):
        acx = a["x"] + a["width"] / 2
        acy = a["y"] + a["height"] / 2
        bcx = b["x"] + b["width"] / 2
        bcy = b["y"] + b["height"] / 2
        aw, ah = a["width"], a["height"]
        bw, bh = b["width"], b["height"]
        overlap = iou(box_tuple(a), box_tuple(b))
        center_dist = math.hypot(acx - bcx, acy - bcy)
        max_dim = max(aw, ah, bw, bh, 1e-6)
        min_dim = min(aw, ah, bw, bh)
        scale_ratio = min(aw * ah, bw * bh) / max(aw * ah, bw * bh, 1e-9)
        width_ratio = min(aw, bw) / max(aw, bw, 1e-9)
        height_ratio = min(ah, bh) / max(ah, bh, 1e-9)
        aspect_ratio = min(aw / max(ah, 1e-9), bw / max(bh, 1e-9)) / max(aw / max(ah, 1e-9), bw / max(bh, 1e-9))
        # Measure how far the smaller candidate center is from the larger box.
        # This is more stable than containment alone for shifted Haar boxes.
        larger, smaller = (a, b) if a["area"] >= b["area"] else (b, a)
        scx = smaller["x"] + smaller["width"] / 2
        scy = smaller["y"] + smaller["height"] / 2
        pad_x = larger["width"] * 0.50
        pad_y = larger["height"] * 0.50
        near_larger = (
            larger["x"] - pad_x <= scx <= larger["x"] + larger["width"] + pad_x and
            larger["y"] - pad_y <= scy <= larger["y"] + larger["height"] + pad_y
        )
        return {
            "overlap": overlap,
            "centerDist": center_dist,
            "maxDim": max_dim,
            "minDim": min_dim,
            "scaleRatio": scale_ratio,
            "widthRatio": width_ratio,
            "heightRatio": height_ratio,
            "aspectRatio": aspect_ratio,
            "nearLarger": near_larger,
        }

    def duplicate_of(a, b):
        g = candidate_geometry(a, b)
        # Strong overlap is enough when the candidate sizes are reasonably
        # similar. This handles shifted detections from adjacent Haar passes.
        strong_overlap = g["overlap"] >= 0.08 and g["scaleRatio"] >= 0.25
        # Center-near duplicate: useful when two boxes have little intersection
        # because one detector returned a noticeably shifted box.
        center_near = (
            g["centerDist"] <= g["maxDim"] * 0.90 and
            g["scaleRatio"] >= 0.22 and
            g["widthRatio"] >= 0.42 and
            g["heightRatio"] >= 0.42 and
            g["aspectRatio"] >= 0.65
        )
        # Dominant-box containment: a smaller Haar false positive whose center
        # lies within a generous halo around the dominant candidate is very
        # likely the same face. The size/aspect gates protect against merging
        # ordinary group-photo faces that happen to be nearby.
        dominant_near = (
            g["nearLarger"] and
            g["centerDist"] <= g["maxDim"] * 1.20 and
            g["scaleRatio"] >= 0.12 and
            g["widthRatio"] >= 0.30 and
            g["heightRatio"] >= 0.30 and
            g["aspectRatio"] >= 0.58
        )
        return strong_overlap or center_near or dominant_near

    deduped = []
    duplicate_hits = 0
    merge_pairs = []
    for candidate in candidates:
        merged = False
        for existing in deduped:
            if duplicate_of(existing, candidate):
                existing["rawDetections"] += candidate.get("rawDetections", 1)
                duplicate_hits += candidate.get("rawDetections", 1)
                merge_pairs.append({
                    "keptArea": round(existing["area"], 6),
                    "mergedArea": round(candidate["area"], 6),
                    "reason": "geometric-duplicate",
                })
                merged = True
                break
        if not merged:
            deduped.append(candidate)
    candidates = deduped

    # Select the primary subject for ID work. Prefer a plausible face that is
    # reasonably centered, then larger area. This avoids accidentally choosing
    # a small side/background false positive.
    def subject_score(f):
        cx = f["x"] + f["width"] / 2
        cy = f["y"] + f["height"] / 2
        center_score = max(0.0, 1.0 - math.hypot(cx - 0.5, cy - 0.42) / 0.65)
        area_score = min(1.0, f["area"] / 0.16)
        plausible = 1.0 if 0.008 <= f["area"] <= 0.65 else 0.0
        return plausible * 0.35 + center_score * 0.35 + area_score * 0.30

    candidates.sort(key=subject_score, reverse=True)
    selected = next((f for f in candidates if 0.008 <= f["area"] <= 0.65), candidates[0] if candidates else None)
    if selected is None:
        print(json.dumps({"ok": True, "found": False, "faces": [], "eyes": [], "eyeLineY": None, "eyeLineDetected": False, "detectorVersion": "haar-multipass-0.9.14"}))
        sys.exit(0)

    fx = round(selected["x"] * W)
    fy = round(selected["y"] * H)
    fw = round(selected["width"] * W)
    fh = round(selected["height"] * H)
    roi_y2 = min(H, fy + fh)
    roi_x2 = min(W, fx + fw)
    roi_base = work[max(0, fy):roi_y2, max(0, fx):roi_x2]

    eye_cascades = [
        cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_eye.xml"),
        cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_eye_tree_eyeglasses.xml"),
    ]
    if any(c.empty() for c in eye_cascades):
        raise RuntimeError("OpenCV eye cascade could not be loaded.")

    # Search only the upper face. Multiple image variants and detector settings
    # improve robustness while keeping the implementation offline.
    eye_candidates = []
    roi_variants = [roi_base, cv2.equalizeHist(roi_base)] if roi_base.size else []
    upper_limit = int(fh * 0.68)
    for roi in roi_variants:
        upper = roi[:upper_limit, :]
        if upper.size == 0:
            continue
        for cascade in eye_cascades:
            for sf, mn in ((1.05, 3), (1.08, 4), (1.10, 5)):
                found = cascade.detectMultiScale(
                    upper, scaleFactor=sf, minNeighbors=mn,
                    minSize=(max(10, int(fw * 0.055)), max(8, int(fh * 0.045))),
                    maxSize=(max(20, int(fw * 0.45)), max(16, int(fh * 0.30))),
                    flags=cv2.CASCADE_SCALE_IMAGE,
                )
                for ex, ey, ew, eh in found:
                    cx = fx + ex + ew / 2
                    cy = fy + ey + eh / 2
                    box = (ex, ey, ew, eh)
                    if not any(iou(box, old) > 0.55 for old in eye_candidates):
                        eye_candidates.append(box)

    eyes = []
    for ex, ey, ew, eh in eye_candidates:
        eyes.append({
            "x": (fx + ex + ew / 2) / W,
            "y": (fy + ey + eh / 2) / H,
            "width": ew / W,
            "height": eh / H,
        })

    eyes.sort(key=lambda e: (e["y"], e["x"]))
    # Keep plausible eye candidates close to the expected eye band.
    eyes = [e for e in eyes if selected["y"] + selected["height"] * 0.08 <= e["y"] <= selected["y"] + selected["height"] * 0.62]

    eye_line_y = None
    eye_pair = []
    if len(eyes) >= 2:
        best = None
        for i in range(len(eyes)):
            for j in range(i + 1, len(eyes)):
                a, b = eyes[i], eyes[j]
                dx = abs(a["x"] - b["x"])
                dy = abs(a["y"] - b["y"])
                if dx < selected["width"] * 0.12 or dx > selected["width"] * 0.95:
                    continue
                if dy > selected["height"] * 0.18:
                    continue
                # Favor horizontally separated, similarly sized candidates.
                size_diff = abs(a["width"] - b["width"]) / max(a["width"], b["width"], 1e-6)
                score = (dx / max(selected["width"], 1e-6)) - 1.5 * dy - 0.25 * size_diff
                if best is None or score > best[0]:
                    best = (score, a, b)
        if best:
            eye_pair = [best[1], best[2]]
            eye_line_y = (best[1]["y"] + best[2]["y"]) / 2

    if eye_line_y is None and eyes:
        # Median is a conservative fallback when one eye is visible.
        eye_line_y = float(np.median([e["y"] for e in eyes]))

    selected_face = {k: selected[k] for k in ("x", "y", "width", "height")}
    print(json.dumps({
        "ok": True,
        "found": True,
        "face": selected_face,
        "faces": candidates[:10],
        "rawFaceDetections": len(raw_candidates),
        "uniqueFaceCount": len(candidates),
        "clusterCount": len(candidates),
        "duplicateMergeCount": duplicate_hits,
        "candidateConsolidation": "geometry-v0.9.15",
        "mergePairs": merge_pairs[:10],
        "subjectSelection": "center-area-score",
        "selectedFaceIndex": 0,
        "eyes": eyes[:10],
        "eyeLineY": eye_line_y,
        "eyePair": eye_pair,
        "eyeLineDetected": eye_line_y is not None,
        "detectorVersion": "haar-multipass-0.9.14"
    }))
except Exception as exc:
    print(json.dumps({"ok": False, "error": str(exc), "detectorVersion": "haar-multipass-0.9.14"}))
