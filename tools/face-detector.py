import sys, json, os, subprocess, math

VERSION = "0.9.17"
YUNET_VERSION = "yunet-local-0.9.17"
HAAR_FALLBACK_VERSION = "haar-multipass-0.9.17-fallback"

try:
    import cv2
    import numpy as np
except Exception as exc:
    print(json.dumps({"ok": False, "error": "OpenCV is not installed. Install the local face engine.", "detail": str(exc), "detectorVersion": HAAR_FALLBACK_VERSION}))
    sys.exit(0)

raw = sys.stdin.buffer.read()
if not raw:
    print(json.dumps({"ok": False, "error": "No image data received.", "detectorVersion": YUNET_VERSION}))
    sys.exit(0)


def norm_box(x, y, w, h, W, H):
    return {"x": float(x / W), "y": float(y / H), "width": float(w / W), "height": float(h / H)}


def safe_model_path():
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    return os.path.join(root, ".face-engine", "models", "face_detection_yunet_2023mar.onnx")


def eye_line_from_landmarks(face, W, H):
    # YuNet returns: bbox(4), right-eye(2), left-eye(2), nose(2), right-mouth(2), left-mouth(2), score(1).
    if len(face) < 15:
        return None, []
    eye_points = [(float(face[4]), float(face[5])), (float(face[6]), float(face[7]))]
    eyes = [{"x": x / W, "y": y / H, "width": 0.0, "height": 0.0} for x, y in eye_points]
    return (eye_points[0][1] + eye_points[1][1]) / (2.0 * H), eyes


def run_yunet(image, model_path):
    if not hasattr(cv2, "FaceDetectorYN"):
        raise RuntimeError("OpenCV FaceDetectorYN is unavailable; install opencv-python 4.10+.")
    if not os.path.isfile(model_path):
        raise FileNotFoundError("YuNet model is not installed.")

    H, W = image.shape[:2]
    # Very wide studio/group photographs can be missed when the full native
    # resolution is passed directly to YuNet. Normalize the inference canvas
    # while preserving aspect ratio, then map detections back to source space.
    max_side = 1600
    scale = min(1.0, max_side / float(max(H, W)))
    if scale < 1.0:
        det_w = max(320, int(round(W * scale)))
        det_h = max(320, int(round(H * scale)))
        infer = cv2.resize(image, (det_w, det_h), interpolation=cv2.INTER_AREA)
    else:
        infer = image
        det_w, det_h = W, H

    detector = cv2.FaceDetectorYN.create(
        model_path, "", (320, 320), 0.60, 0.30, 5000,
        cv2.dnn.DNN_BACKEND_OPENCV, cv2.dnn.DNN_TARGET_CPU
    )
    detector.setInputSize((det_w, det_h))
    result = detector.detect(infer)
    detections = result[1] if isinstance(result, tuple) else result
    if detections is None:
        detections = np.empty((0, 15), dtype=np.float32)

    faces = []
    source_scale_x = W / float(det_w)
    source_scale_y = H / float(det_h)
    for row in detections:
        x, y, w, h = [float(v) for v in row[:4]]
        x *= source_scale_x
        y *= source_scale_y
        w *= source_scale_x
        h *= source_scale_y
        x = max(0.0, min(x, W - 1))
        y = max(0.0, min(y, H - 1))
        w = max(1.0, min(w, W - x))
        h = max(1.0, min(h, H - y))
        box = norm_box(x, y, w, h, W, H)
        box["score"] = float(row[14]) if len(row) >= 15 else None
        landmark_values = row[4:14]
        box["landmarks"] = {
            "rightEye": {"x": float(landmark_values[0] * source_scale_x / W), "y": float(landmark_values[1] * source_scale_y / H)},
            "leftEye": {"x": float(landmark_values[2] * source_scale_x / W), "y": float(landmark_values[3] * source_scale_y / H)},
            "nose": {"x": float(landmark_values[4] * source_scale_x / W), "y": float(landmark_values[5] * source_scale_y / H)},
            "rightMouth": {"x": float(landmark_values[6] * source_scale_x / W), "y": float(landmark_values[7] * source_scale_y / H)},
            "leftMouth": {"x": float(landmark_values[8] * source_scale_x / W), "y": float(landmark_values[9] * source_scale_y / H)},
        }
        box["area"] = float((w * h) / (W * H))
        faces.append(box)

    faces.sort(key=lambda f: (f.get("score") or 0.0, f["area"]), reverse=True)
    if not faces:
        return {
            "ok": True, "found": False, "face": None, "faces": [],
            "rawFaceDetections": 0, "uniqueFaceCount": 0, "clusterCount": 0,
            "duplicateMergeCount": 0, "candidateConsolidation": "yunet-nms-v0.9.17",
            "mergePairs": [], "subjectSelection": "score-area-center",
            "selectedFaceIndex": None, "eyes": [], "eyePair": [],
            "eyeLineY": None, "eyeLineDetected": False,
            "detectorVersion": YUNET_VERSION,
            "detectorEngine": "OpenCV FaceDetectorYN",
            "model": "YuNet 2023mar",
            "modelPath": model_path,
            "inferenceScale": scale,
            "inferenceSize": {"width": det_w, "height": det_h},
        }

    def subject_score(f):
        cx = f["x"] + f["width"] / 2
        cy = f["y"] + f["height"] / 2
        center_score = max(0.0, 1.0 - math.hypot(cx - 0.5, cy - 0.42) / 0.65)
        area_score = min(1.0, f["area"] / 0.16)
        confidence = max(0.0, min(1.0, float(f.get("score") or 0.0)))
        plausible = 1.0 if 0.0015 <= f["area"] <= 0.65 else 0.0
        return plausible * 0.20 + confidence * 0.45 + center_score * 0.20 + area_score * 0.15

    selected_index = max(range(len(faces)), key=lambda i: subject_score(faces[i]))
    selected = faces[selected_index]
    eye_line_y = None
    eye_pair = []
    if selected.get("landmarks"):
        re = selected["landmarks"]["rightEye"]
        le = selected["landmarks"]["leftEye"]
        eye_pair = [
            {"x": re["x"], "y": re["y"], "width": 0.0, "height": 0.0},
            {"x": le["x"], "y": le["y"], "width": 0.0, "height": 0.0},
        ]
        eye_line_y = (re["y"] + le["y"]) / 2.0

    clean_faces = []
    for f in faces[:20]:
        clean = {k: f[k] for k in ("x", "y", "width", "height", "area", "score")}
        clean["landmarks"] = f["landmarks"]
        clean["rawDetections"] = 1
        clean_faces.append(clean)

    selected_face = {k: selected[k] for k in ("x", "y", "width", "height")}
    selected_face["landmarks"] = selected.get("landmarks", {})
    selected_face["score"] = selected.get("score")
    return {
        "ok": True,
        "found": True,
        "face": selected_face,
        "faces": clean_faces,
        "rawFaceDetections": len(faces),
        "uniqueFaceCount": len(faces),
        "clusterCount": len(faces),
        "duplicateMergeCount": 0,
        "candidateConsolidation": "yunet-nms-v0.9.17",
        "mergePairs": [],
        "subjectSelection": "score-area-center",
        "selectedFaceIndex": selected_index,
        "eyes": eye_pair,
        "eyePair": eye_pair,
        "eyeLineY": eye_line_y,
        "eyeLineDetected": eye_line_y is not None,
        "detectorVersion": YUNET_VERSION,
        "detectorEngine": "OpenCV FaceDetectorYN",
        "model": "YuNet 2023mar",
        "modelPath": model_path,
        "inferenceScale": scale,
        "inferenceSize": {"width": det_w, "height": det_h},
    }

def run_haar_fallback(raw_bytes):
    fallback = os.path.join(os.path.dirname(__file__), "face-detector-haar.py")
    try:
        completed = subprocess.run(
            [sys.executable, fallback], input=raw_bytes, stdout=subprocess.PIPE,
            stderr=subprocess.PIPE, timeout=18
        )
        payload = json.loads(completed.stdout.decode("utf-8"))
        payload["detectorVersion"] = HAAR_FALLBACK_VERSION
        payload["detectorEngine"] = "OpenCV Haar cascade fallback"
        payload["candidateConsolidation"] = payload.get("candidateConsolidation", "geometry-v0.9.16-fallback")
        payload["fallback"] = True
        payload["fallbackReason"] = "YuNet unavailable or failed."
        return payload
    except Exception as exc:
        return {"ok": False, "error": str(exc), "detectorVersion": HAAR_FALLBACK_VERSION, "fallback": True}

try:
    data = np.frombuffer(raw, dtype=np.uint8)
    image = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("The image could not be decoded by OpenCV.")

    model_path = safe_model_path()
    try:
        result = run_yunet(image, model_path)
    except Exception as exc:
        result = run_haar_fallback(raw)
        result["fallbackReason"] = str(exc)
        result["yunetModelPath"] = model_path
    print(json.dumps(result))
except Exception as exc:
    print(json.dumps({"ok": False, "error": str(exc), "detectorVersion": YUNET_VERSION}))
