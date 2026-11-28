import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeArcRadius,
  computeBladeOpacity,
  computeBladeTransform,
  computeGeometrySnapshot,
  computeSweepClip,
  getNaturalInwardDirection,
  normalizeCorner,
  progressToTheta,
  resolveSweepBasis,
} from '../dist/fan-rib-wipe.js';

const CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left'];
const DIRECTIONS = ['cw', 'ccw'];
const VIEWPORTS = [
  { name: 'desktop-16:9', vw: 1440, vh: 810 },
  { name: 'ultrawide-21:9', vw: 2560, vh: 1080 },
  { name: 'mobile-9:16', vw: 390, vh: 844 },
  { name: 'square-1:1', vw: 800, vh: 800 },
];

function parsePolygon(clipPath) {
  assert.match(clipPath, /^polygon\((.+)\)$/);
  const inner = clipPath.slice('polygon('.length, -1);
  return inner.split(',').map((pair) => {
    const parts = pair.trim().split(/\s+/);
    return [parseFloat(parts[0]), parseFloat(parts[1])];
  });
}

function pointInPolygon(px, py, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    const intersect =
      yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

test('normalizeCorner supports full names and short aliases', () => {
  assert.equal(normalizeCorner('tl'), 'top-left');
  assert.equal(normalizeCorner('tr'), 'top-right');
  assert.equal(normalizeCorner('br'), 'bottom-right');
  assert.equal(normalizeCorner('bl'), 'bottom-left');
  assert.equal(normalizeCorner('top-right'), 'top-right');
});

test('getNaturalInwardDirection alternates CW/CCW from horizontal edge', () => {
  assert.equal(getNaturalInwardDirection('top-left'), 'cw');
  assert.equal(getNaturalInwardDirection('top-right'), 'ccw');
  assert.equal(getNaturalInwardDirection('bottom-right'), 'cw');
  assert.equal(getNaturalInwardDirection('bottom-left'), 'ccw');
});

test('resolveSweepBasis anchors exact corner and orthonormal edges for all 8 variants', () => {
  const vw = 1200;
  const vh = 800;
  for (const corner of CORNERS) {
    for (const dir of DIRECTIONS) {
      const b = resolveSweepBasis(corner, dir, vw, vh);
      // e and f must be unit vectors and orthogonal
      assert.equal(b.ex * b.ex + b.ey * b.ey, 1);
      assert.equal(b.fx * b.fx + b.fy * b.fy, 1);
      assert.ok(Math.abs(b.ex * b.fx + b.ey * b.fy) === 0);
      // Cross product sign matches screen-space CW (+1) or CCW (-1)
      const cross = b.ex * b.fy - b.ey * b.fx;
      assert.equal(cross, dir === 'cw' ? 1 : -1, `${corner} ${dir} cross product mismatch`);
    }
  }
});

test('progressToTheta hits exact 45deg midpoint on square viewports and respects overscan bounds', () => {
  for (const corner of CORNERS) {
    for (const dir of DIRECTIONS) {
      const start = progressToTheta(0, 1000, 1000, corner, dir);
      assert.equal(start.thetaDeg, -4);
      assert.equal(computeBladeOpacity(start.thetaDeg), 0);

      const mid = progressToTheta(0.5, 1000, 1000, corner, dir);
      assert.ok(Math.abs(mid.thetaDeg - 45) < 1e-6, `${corner} ${dir} expected 45deg, got ${mid.thetaDeg}`);

      const end = progressToTheta(1, 1000, 1000, corner, dir);
      assert.equal(end.thetaDeg, 95);
      assert.equal(computeBladeOpacity(end.thetaDeg), 0);
    }
  }
});

test('computeSweepClip covers opposite viewport corner cleanly near 90deg with zero white bleed', () => {
  for (const vp of VIEWPORTS) {
    const r = computeArcRadius(vp.vw, vp.vh);
    assert.ok(r > Math.hypot(vp.vw, vp.vh), `${vp.name} radius must exceed viewport diagonal`);

    for (const corner of CORNERS) {
      for (const dir of DIRECTIONS) {
        assert.equal(computeSweepClip(90, vp.vw, vp.vh, corner, dir), 'none');

        const almostFull = computeSweepClip(89.97, vp.vw, vp.vh, corner, dir);
        const ptsFull = parsePolygon(almostFull);
        assert.equal(ptsFull.length, 4);

        // Inset interior corners of the viewport must all be covered right before 89.98deg snap
        const inset = 2;
        const innerCorners = [
          [inset, inset],
          [vp.vw - inset, inset],
          [vp.vw - inset, vp.vh - inset],
          [inset, vp.vh - inset],
        ];
        for (const [cx, cy] of innerCorners) {
          assert.ok(
            pointInPolygon(cx, cy, ptsFull),
            `${vp.name} ${corner} ${dir} leaked corner (${cx},${cy}) at 89.97deg`
          );
        }

        // At 0.1deg, far interior center must not yet be revealed
        const barelyOpen = computeSweepClip(0.1, vp.vw, vp.vh, corner, dir);
        const ptsOpen = parsePolygon(barelyOpen);
        assert.equal(ptsOpen.length, 3);
        assert.equal(
          pointInPolygon(vp.vw / 2, vp.vh / 2, ptsOpen),
          false,
          `${vp.name} ${corner} ${dir} unexpectedly revealed center at 0.1deg`
        );
      }
    }
  }
});

test('computeSweepClip stays continuous across the 45deg triangle-to-quad transition', () => {
  const vw = 1600;
  const vh = 900;
  for (const corner of CORNERS) {
    for (const dir of DIRECTIONS) {
      const triPts = parsePolygon(computeSweepClip(45, vw, vh, corner, dir));
      const quadPts = parsePolygon(computeSweepClip(45.01, vw, vh, corner, dir));
      assert.equal(triPts.length, 3);
      assert.equal(quadPts.length, 4);
      // First three vertices should match closely across the transition
      for (let i = 0; i < 3; i++) {
        assert.ok(Math.abs(triPts[i][0] - quadPts[i][0]) < 2);
        assert.ok(Math.abs(triPts[i][1] - quadPts[i][1]) < 2);
      }
    }
  }
});

test('computeGeometrySnapshot & computeBladeTransform produce consistent transforms and phases', () => {
  const start = computeGeometrySnapshot(0, 1280, 720, 'top-left', 'cw');
  assert.equal(start.phase, 'idle-start');

  const midLow = computeGeometrySnapshot(0.25, 1280, 720, 'bottom-right', 'ccw');
  assert.equal(midLow.phase, 'triangle');
  assert.match(midLow.bladeTransform, /^translate3d\(1280px, 720px, 0\) rotate\(/);
  assert.match(midLow.bladeTransform, /scaleY\(-1\)$/);

  const end = computeGeometrySnapshot(1, 1280, 720, 'bottom-left', 'cw');
  assert.equal(end.phase, 'idle-end');
  assert.equal(end.clipPath, 'none');

  const trTransform = computeBladeTransform(30, 1200, 800, 'tr', 'ccw');
  assert.equal(trTransform, 'translate3d(1200px, 0px, 0) rotate(150.000deg) scaleY(-1)');
});
