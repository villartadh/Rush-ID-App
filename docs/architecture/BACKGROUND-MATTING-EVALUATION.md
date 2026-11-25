# Background matting evaluation plan

## Current fallback design

- MODNet remains the default local matting engine and keeps the hardware-adaptive inference tiers.
- If MODNet or its ONNX model cannot run, the app automatically uses the existing GrabCut path.
- Step 3 also lets the operator deliberately run GrabCut to review an alternate result.
- Each job snapshot records the chosen method. The operator reviews the image before continuing to package and print.

## Candidate model

P3M-Net is a portrait-matting candidate because its authors describe a trimap-free model that predicts alpha mattes and publish inference code and pretrained weights. The paper's benchmark results are not evidence that P3M-Net will outperform the current packaged MODNet model on this shop's images. Before integration, confirm the separate terms for the exact weights, CPU inference requirements, ONNX export feasibility, model size, offline installer behavior, and Windows performance.

References: [official P3M-Net repository](https://github.com/ViTAE-Transformer/P3M-Net), [P3M-Net paper](https://arxiv.org/abs/2104.14222).

## Comparison procedure

1. Use public portrait samples or images supplied with operator consent. Keep them local; do not upload customer ID photos for model evaluation.
2. Include difficult but common cases: fine hair, dark hair on a dark background, light clothing on a light background, glasses, shoulder edges, and uneven lighting.
3. Compare each model on the original-resolution photo and inspect the transparent matte plus composites over white and light blue.
4. Record edge quality, missing/extra subject regions, processing time, peak memory, CPU usage, and model/install size on a lower-spec and a higher-spec Windows machine.
5. Change the recommended default only if the candidate is consistently better on these cases and remains supportable offline. Keep MODNet and GrabCut available as recovery choices during the pilot.

For halo cleanup review, compare Off, Gentle, and Strong against the same source and cutout method. Inspect white and light-blue composites at normal print-preview size. Reject strengths that create dark outlines, erase flyaway hair, or introduce color shifts in clothing. This correction is a heuristic and must remain adjustable.

Similar foreground and background colors are ambiguous from one RGB photo. v0.12.13 adds a narrow face-anchored neck/chest protection prior for that case. Compare it on and off for shirts close in color to the wall, and turn it off when the detected face guide or centered portrait assumption is inaccurate. It does not replace a future local restore/erase brush for unusual poses or backgrounds.
