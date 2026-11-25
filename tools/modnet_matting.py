import cv2
import numpy as np
from pathlib import Path
import ctypes
import os

MODEL_VERSION = "modnet-photographic-onnx"
GIB = 1024 ** 3


def available_memory_bytes():
    """Return currently available physical RAM without adding a dependency."""
    if os.name == "nt":
        class MemoryStatus(ctypes.Structure):
            _fields_ = [
                ("dwLength", ctypes.c_ulong),
                ("dwMemoryLoad", ctypes.c_ulong),
                ("ullTotalPhys", ctypes.c_ulonglong),
                ("ullAvailPhys", ctypes.c_ulonglong),
                ("ullTotalPageFile", ctypes.c_ulonglong),
                ("ullAvailPageFile", ctypes.c_ulonglong),
                ("ullTotalVirtual", ctypes.c_ulonglong),
                ("ullAvailVirtual", ctypes.c_ulonglong),
                ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
            ]

        status = MemoryStatus()
        status.dwLength = ctypes.sizeof(MemoryStatus)
        try:
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status)):
                return int(status.ullAvailPhys)
        except Exception:
            return None
    try:
        return int(os.sysconf("SC_AVPHYS_PAGES") * os.sysconf("SC_PAGE_SIZE"))
    except (AttributeError, OSError, ValueError):
        return None


def choose_processing_profile():
    """Scale matting resolution to available CPU and memory with firm caps."""
    cores = max(1, int(os.cpu_count() or 1))
    available_memory = available_memory_bytes()
    if cores >= 12 and available_memory is not None and available_memory >= 12 * GIB:
        tier, input_size, max_side, cpu_threads = "max-detail", 1536, 2400, min(10, cores)
    elif cores >= 8 and available_memory is not None and available_memory >= 8 * GIB:
        tier, input_size, max_side, cpu_threads = "high-detail", 1280, 2000, min(8, cores)
    elif cores >= 4 and available_memory is not None and available_memory >= 4 * GIB:
        tier, input_size, max_side, cpu_threads = "balanced", 1024, 1700, min(4, cores)
    else:
        tier, input_size, max_side, cpu_threads = "compatible", 768, 1400, min(2, cores)
    return {
        "tier": tier,
        "input_size": input_size,
        "max_side": max_side,
        "cpu_threads": cpu_threads,
        "logical_cores": cores,
        "available_memory_gib": round(available_memory / GIB, 2) if available_memory is not None else None,
        "execution_provider": "CPUExecutionProvider",
    }

class NeuralMattingUnavailable(RuntimeError):
    pass


def load_session(model_path, cpu_threads=2):
    try:
        import onnxruntime as ort
    except Exception as exc:
        raise NeuralMattingUnavailable(f"ONNX Runtime is unavailable: {exc}")
    if not Path(model_path).exists():
        raise NeuralMattingUnavailable(f"MODNet model not found: {model_path}")
    options = ort.SessionOptions()
    options.intra_op_num_threads = max(1, min(10, int(cpu_threads)))
    options.inter_op_num_threads = 1
    options.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
    providers = ["CPUExecutionProvider"]
    try:
        session = ort.InferenceSession(str(model_path), sess_options=options, providers=providers)
    except Exception as exc:
        raise NeuralMattingUnavailable(f"Could not load MODNet ONNX model: {exc}")
    inp = session.get_inputs()[0]
    return session, inp.name, [o.name for o in session.get_outputs()]


def preprocess(image, input_size=768):
    h, w = image.shape[:2]
    rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    # Keep more edge detail for hair and clothing. Do not enlarge small originals,
    # and cap very wide/tall images so CPU inference remains bounded.
    scale = min(1.0, input_size / min(h, w), (input_size * 2) / max(h, w))
    nh = max(32, int(round(h * scale)))
    nw = max(32, int(round(w * scale)))
    nh = max(32, nh - (nh % 32))
    nw = max(32, nw - (nw % 32))
    resized = cv2.resize(rgb, (nw, nh), interpolation=cv2.INTER_AREA)
    x = resized.astype(np.float32) / 255.0
    x = (x - 0.5) / 0.5
    x = np.transpose(x, (2, 0, 1))[None, ...]
    return x, h, w, (nh, nw)


def predict(image, model_path, input_size=768, cpu_threads=2):
    session, input_name, output_names = load_session(model_path, cpu_threads=cpu_threads)
    tensor, oh, ow, work_shape = preprocess(image, input_size)
    result = session.run(output_names, {input_name: tensor})
    matte = result[0]
    if matte.ndim == 4:
        matte = matte[0, 0]
    elif matte.ndim == 3:
        matte = matte[0]
    matte = np.asarray(matte, dtype=np.float32)
    # Some exports use an unrestricted numeric output; clamp for safe alpha use.
    matte = np.clip(matte, 0.0, 1.0)
    matte = cv2.resize(matte, (ow, oh), interpolation=cv2.INTER_LINEAR)
    # Gentle edge cleanup without destroying hair detail.
    matte = cv2.GaussianBlur(matte, (0, 0), sigmaX=0.65)
    return np.clip(matte, 0.0, 1.0).astype(np.float32), work_shape
