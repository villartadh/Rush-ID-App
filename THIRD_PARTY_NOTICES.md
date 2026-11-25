# Third-Party Notices — Rush ID Maker v0.12.43

## YuNet face detector

- Model: `face_detection_yunet_2023mar.onnx`
- Upstream: OpenCV Zoo `face_detection_yunet`
- Model license: MIT
- SHA-256: `8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4`
- Runtime mirror used by installer: `https://huggingface.co/pollen-robotics/face_detection_yunet_2023mar/resolve/main/face_detection_yunet_2023mar.onnx`
- The mirror describes the file as an unmodified OpenCV Zoo model and documents the same SHA-256.
- YuNet returns a face bounding box, five facial landmarks, and a confidence score. Rush ID Maker uses it locally through OpenCV `FaceDetectorYN`.

## MODNet

- Model: MODNet photographic ONNX
- Upstream project: ZHKKKe/MODNet
- Runtime distribution used by installer: clibdev/MODNet release asset
- Model SHA-256: `d381d71c0e85f0edc28df99a6dd59544b0c33cc2bf234b1fc22aa417fec127be`
- Model is downloaded during installation and used locally/offline at runtime.

## OpenCV / NumPy / ONNX Runtime

These Python dependencies retain their respective upstream licenses. They are installed into the application's local `.face-engine` environment and are not vendored into the application source ZIP.
