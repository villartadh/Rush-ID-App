const EPS = 1e-8;

function intersects(a, b) {
  return !(
    a.x + a.w <= b.x + EPS ||
    b.x + b.w <= a.x + EPS ||
    a.y + a.h <= b.y + EPS ||
    b.y + b.h <= a.y + EPS
  );
}

function contains(a, b) {
  return (
    b.x >= a.x - EPS &&
    b.y >= a.y - EPS &&
    b.x + b.w <= a.x + a.w + EPS &&
    b.y + b.h <= a.y + a.h + EPS
  );
}

function prune(rects) {
  return rects.filter((r, i) =>
    !rects.some((other, j) => i !== j && contains(other, r))
  );
}

function splitFreeRect(free, used) {
  if (!intersects(free, used)) return [free];

  const result = [];
  if (used.x > free.x + EPS)
    result.push({ x: free.x, y: free.y, w: used.x - free.x, h: free.h });

  if (used.x + used.w < free.x + free.w - EPS)
    result.push({
      x: used.x + used.w,
      y: free.y,
      w: free.x + free.w - used.x - used.w,
      h: free.h
    });

  if (used.y > free.y + EPS)
    result.push({ x: free.x, y: free.y, w: free.w, h: used.y - free.y });

  if (used.y + used.h < free.y + free.h - EPS)
    result.push({
      x: free.x,
      y: used.y + used.h,
      w: free.w,
      h: free.y + free.h - used.y - used.h
    });

  return result.filter(r => r.w > EPS && r.h > EPS);
}

function orientationCandidates(item, autoRotate) {
  const mode = item.orientationMode || "auto";
  const allowRotation = autoRotate && mode === "auto";
  const candidates = [{ w: item.w, h: item.h, layoutRotated: false }];

  if (allowRotation && Math.abs(item.w - item.h) > EPS) {
    candidates.push({ w: item.h, h: item.w, layoutRotated: true });
  }

  return candidates;
}

function preferredOrientation(item, usableW, usableH, autoRotate, gap = 0) {
  if (!autoRotate || item.orientationMode !== "auto" || Math.abs(item.w - item.h) <= EPS) return false;

  // Capacity must include the configured inter-photo gap. Ignoring gap can
  // prefer an orientation that looks denser mathematically but actually
  // consumes an extra sheet once spacing is enforced.
  const capacityAlong = (available, size) =>
    Math.max(0, Math.floor((available + gap + EPS) / (size + gap)));

  const normalCapacity =
    capacityAlong(usableW, item.w) *
    capacityAlong(usableH, item.h);

  const rotatedCapacity =
    capacityAlong(usableW, item.h) *
    capacityAlong(usableH, item.w);

  // For a package made from one photo size, prefer the orientation that
  // maximizes how many copies fit on a blank 4x6 sheet. This prevents
  // 3x2 copies from being inconsistently mixed between 3x2 and 2x3.
  return rotatedCapacity > normalCapacity;
}

function compareScoreVectors(a, b) {
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    const left = Number(a[index] ?? 0);
    const right = Number(b[index] ?? 0);
    if (Math.abs(left - right) <= EPS) continue;
    return left < right ? -1 : 1;
  }
  return 0;
}

function bestPlacement(sheet, item, autoRotate, gap) {
  const candidates = [];

  for (const o of orientationCandidates(item, autoRotate)) {
    for (const free of sheet.free) {
      if (o.w <= free.w + EPS && o.h <= free.h + EPS) {
        const leftoverW = free.w - o.w;
        const leftoverH = free.h - o.h;

        // Prefer an orientation that preserves the greatest number of
        // same-sized rectangles in the current free area. This prevents
        // Auto Rotate from making a layout worse merely because one rotated
        // rectangle has a smaller short-side remainder.
        const capacity = Math.floor((free.w + EPS) / o.w) *
                         Math.floor((free.h + EPS) / o.h);

        candidates.push({
          x: free.x,
          y: free.y,
          w: o.w,
          h: o.h,
          layoutRotated: o.layoutRotated,
          score: [
            item.sameSizePackage && o.layoutRotated !== item.preferredRotated ? 1 : 0,
            -capacity,
            leftoverW * leftoverH,
            Math.min(leftoverW, leftoverH),
            Math.max(leftoverW, leftoverH),
            free.y,
            free.x,
            o.layoutRotated ? 1 : 0
          ]
        });
      }
    }
  }

  candidates.sort((a, b) => compareScoreVectors(a.score, b.score));

  return candidates[0] || null;
}

function place(sheet, placement, gap) {
  const used = {
    x: placement.x,
    y: placement.y,
    w: placement.w + gap,
    h: placement.h + gap
  };

  const nextFree = [];
  for (const free of sheet.free) {
    nextFree.push(...splitFreeRect(free, used));
  }

  sheet.free = prune(nextFree);
  sheet.placed.push(placement);
}

function createSheet(width, height) {
  return {
    free: [{ x: 0, y: 0, w: width, h: height }],
    placed: []
  };
}

function packPackage(items, options = {}) {
  const paperW = 6;
  const paperH = 4;
  const margin = Math.max(0, Number(options.margin ?? 0.05));
  const gap = Math.max(0, Number(options.gap ?? 0.05));
  const autoRotate = options.autoRotate !== false;

  const usableW = paperW - margin * 2;
  const usableH = paperH - margin * 2;

  const expanded = [];
  items.forEach((item, itemIndex) => {
    for (let copy = 0; copy < item.quantity; copy++) {
      expanded.push({
        w: item.width,
        h: item.height,
        itemIndex,
        copy,
        preferredRotated: false,
        orientationMode: item.orientationMode || "auto"
      });
    }
  });

  const sameSizePackage = expanded.length > 0 && expanded.every(
    item => Math.abs(item.w - expanded[0].w) <= EPS &&
            Math.abs(item.h - expanded[0].h) <= EPS
  );

  if (sameSizePackage) {
    const preferred = preferredOrientation(
      expanded[0],
      usableW,
      usableH,
      autoRotate,
      gap
    );
    expanded.forEach(item => {
      item.preferredRotated = preferred;
      item.sameSizePackage = true;
    });
  }

  expanded.sort((a, b) => {
    const area = b.w * b.h - a.w * a.h;
    if (Math.abs(area) > EPS) return area;
    return Math.max(b.w, b.h) - Math.max(a.w, a.h);
  });

  const sheets = [];
  const impossible = [];

  for (const item of expanded) {
    let best = null;

    for (let sheetIndex = 0; sheetIndex < sheets.length; sheetIndex++) {
      const candidate = bestPlacement(sheets[sheetIndex], item, autoRotate, gap);
      if (!candidate) continue;

      const key = [...candidate.score, sheetIndex];
      if (!best || compareScoreVectors(key, best.key) < 0) {
        best = { sheetIndex, candidate, key };
      }
    }

    if (best) {
      place(
        sheets[best.sheetIndex],
        {
          x: best.candidate.x,
          y: best.candidate.y,
          w: best.candidate.w,
          h: best.candidate.h,
          itemIndex: item.itemIndex,
          copy: item.copy,
          layoutRotated: best.candidate.layoutRotated
        },
        gap
      );
      continue;
    }

    const newSheet = createSheet(usableW, usableH);
    const candidate = bestPlacement(newSheet, item, autoRotate, gap);

    if (!candidate) {
      impossible.push(item);
      continue;
    }

    place(
      newSheet,
      {
        x: candidate.x,
        y: candidate.y,
        w: candidate.w,
        h: candidate.h,
        itemIndex: item.itemIndex,
        copy: item.copy,
        layoutRotated: candidate.layoutRotated
      },
      gap
    );

    sheets.push(newSheet);
  }

  return {
    paperWidth: paperW,
    paperHeight: paperH,
    margin,
    gap,
    sheets,
    totalPhotos: expanded.length,
    rotatedPhotos: sheets.reduce(
      (sum, sheet) => sum + sheet.placed.filter(p => p.layoutRotated).length,
      0
    ),
    impossible
  };
}

module.exports = { packPackage };
