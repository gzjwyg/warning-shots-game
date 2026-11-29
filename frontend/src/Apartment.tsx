import { useEffect, useRef } from 'react';
import { ui } from './locale';

type Point = [number, number, number];
type Pixel = [number, number];

function drawRoom(ctx: CanvasRenderingContext2D, water: number, power: boolean, floor: number) {
  const w = 620,
    h = 390;
  ctx.clearRect(0, 0, w, h);
  const ink = '#aac5ac',
    dark = '#183b36',
    gold = '#e4bc79';
  const project = ([x, y, z]: Point): Pixel => [310 + 1.28 * (x - y), 158 + 0.56 * (x + y) - 1.12 * z];
  const path = (points: Pixel[], stroke: string, fill?: string, weight = 1) => {
    if (!points.length) return;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.lineJoin = 'round';
    ctx.stroke();
  };
  const face = (pts: Point[], fill: string, stroke = ink, weight = 1) =>
    path(pts.map(project), stroke, fill, weight);
  const line = (a: Point, b: Point, color = ink, weight = 1) =>
    path([project(a), project(b)], color, undefined, weight);
  const box = (
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    colors: string[],
    stroke = ink,
  ) => {
    face(
      [
        [x, y + dy, z],
        [x + dx, y + dy, z],
        [x + dx, y + dy, z + dz],
        [x, y + dy, z + dz],
      ],
      colors[1],
      stroke,
    );
    face(
      [
        [x + dx, y, z],
        [x + dx, y + dy, z],
        [x + dx, y + dy, z + dz],
        [x + dx, y, z + dz],
      ],
      colors[2],
      stroke,
    );
    face(
      [
        [x, y, z + dz],
        [x + dx, y, z + dz],
        [x + dx, y + dy, z + dz],
        [x, y + dy, z + dz],
      ],
      colors[0],
      stroke,
    );
  };
  const ellipse = (x: number, y: number, rx: number, ry: number, fill: string, stroke: string) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  };
  const wood = ['#7c8e70', '#506a56', '#3e5c4c'],
    pale = ['#a1b19a', '#79947f', '#526f64'];
  const shadow = ['#536d59', '#334e43', '#273f37'],
    book = ['#d5ba89', '#987e53', '#766345'];
  const wall = ['#658578', '#456c60', '#34584f'];
  // The open floor plan shares the planner's water count and household floor.
  face(
    [
      [-6, -6, -11],
      [188, -6, -11],
      [188, 150, -11],
      [-6, 150, -11],
    ],
    '#142e2d',
    '#35544a',
  );
  box(-4, -4, -6, 188, 149, 6, shadow);
  face(
    [
      [0, 0, 0],
      [180, 0, 0],
      [180, 140, 0],
      [0, 140, 0],
    ],
    '#4a6858',
    '#a1b69b',
    1.3,
  );
  for (let x = 0; x <= 180; x += 12) line([x, 0, 0], [x, 140, 0], '#748773', 0.65);
  for (let y = 12; y < 140; y += 24)
    for (let x = y % 48 ? 0 : 12; x < 180; x += 24)
      line([x, y, 0], [Math.min(180, x + 12), y, 0], '#728471', 0.6);
  box(-3, 0, 0, 3, 141, 98, wall);
  box(0, -3, 0, 180, 3, 98, wall);
  for (let z = 8; z < 98; z += 16) {
    line([0, 0, z], [0, 140, z], '#668578', 0.55);
    line([0, 0, z], [180, 0, z], '#668578', 0.55);
  }
  // Two window bays, with separate frames, panes and a city beyond.
  for (const [start, end] of [
    [19, 73],
    [80, 129],
  ]) {
    face(
      [
        [0, start, 38],
        [0, end, 38],
        [0, end, 83],
        [0, start, 83],
      ],
      '#243f3a',
      '#ccd3ac',
      1.5,
    );
    const glass = power ? '#aac4ad' : '#93aaa1';
    face(
      [
        [1, start + 3, 41],
        [1, end - 3, 41],
        [1, end - 3, 80],
        [1, start + 3, 80],
      ],
      glass,
      '#506f64',
    );
    for (let y = start + 4; y < end - 6; y += 6) {
      const z = 46 + ((y * 13) % 18);
      face(
        [
          [1, y, 41],
          [1, y + 5, 41],
          [1, y + 5, z],
          [1, y, z],
        ],
        '#728f82',
        '#728f82',
        0.4,
      );
      if (y % 3) line([1, y + 2, 43], [1, y + 2, z - 2], '#8fa597', 0.5);
    }
    line([2, (start + end) / 2, 40], [2, (start + end) / 2, 82], '#305345', 2);
    line([2, start, 62], [2, end, 62], '#426454', 1);
    box(0, start - 1, 36, 5, end - start + 2, 2, pale);
  }
  // Entrance, rail and a notice pinned beside the door.
  face(
    [
      [14, 0, 0],
      [43, 0, 0],
      [43, 0, 72],
      [14, 0, 72],
    ],
    '#334e45',
    '#b6c2a2',
    1.3,
  );
  face(
    [
      [17, 1, 2],
      [40, 1, 2],
      [40, 1, 69],
      [17, 1, 69],
    ],
    '#5d7765',
    '#91a78e',
  );
  line([34, 2, 34], [38, 2, 34], gold, 2);
  face(
    [
      [50, 1, 53],
      [62, 1, 53],
      [62, 1, 70],
      [50, 1, 70],
    ],
    '#d1bf91',
    '#435b49',
  );
  for (let z = 58; z < 68; z += 3) line([52, 2, z], [60, 2, z], '#7e7e65', 0.7);
  // A built-in cabinet and stock shelves.
  box(79, 2, 0, 94, 22, 43, wood);
  for (let x = 80; x < 170; x += 23) {
    line([x, 24, 2], [x, 24, 41]);
    line([x + 8, 24, 34], [x + 14, 24, 34], '#c3bd96', 1.6);
  }
  box(77, 1, 42, 97, 25, 3, pale);
  for (const z of [62, 83]) box(80, 1, z, 91, 15, 2, pale);
  for (const x of [81, 114, 169]) line([x, 2, 45], [x, 2, 83], '#bbc6a5', 1.3);
  for (let k = 0; k < 7; k++) box(84 + k * 3.5, 5, 65, 3, 9, 9 + ((k * 5) % 8), k % 3 === 0 ? book : wood);
  for (let k = 0; k < 4; k++) box(130 + k * 7, 5, 65, 5, 9, 7, pale);
  for (let k = 0; k < Math.min(4, water); k++) {
    const x = 83 + k * 10;
    box(x, 8, 45, 8, 9, 12, ['#c5d4bc', '#8ba997', '#76978b']);
    box(x + 2, 10, 57, 4, 4, 2, pale);
  }
  for (let k = 0; k < 3; k++) box(141 + k * 6, 9, 45, 5, 7, 9 + k, book);
  // A woven rug beneath the low table.
  face(
    [
      [57, 54, 0.5],
      [129, 54, 0.5],
      [129, 112, 0.5],
      [57, 112, 0.5],
    ],
    '#758574',
    '#bdc4a4',
  );
  for (let y = 57; y < 111; y += 4) line([58, y, 1], [129, y, 1], '#8e9b84', 0.55);
  for (const x of [60, 126]) line([x, 55, 1], [x, 112, 1], '#c2c5a2', 1);
  // Sofa on the left wall.
  box(5, 72, 2, 29, 60, 12, wood);
  box(5, 72, 13, 7, 60, 20, pale);
  for (const y of [74, 102]) box(12, y, 13, 19, 26, 5, pale);
  for (const y of [70, 130]) box(6, y, 12, 28, 4, 14, wood);
  for (const y of [78, 107]) box(12, y, 17, 4, 17, 11, ['#d0b78a', '#9e8c68', '#817858']);
  // Low desk, a radio, open folio and cup.
  for (const x of [72, 110]) for (const y of [69, 96]) box(x, y, 1, 3, 3, 14, shadow);
  box(68, 66, 15, 49, 37, 3, wood);
  box(75, 70, 18, 14, 5, 9, ['#c8ba92', '#817e66', '#5c6554']);
  line([79, 70, 27], [75, 70, 39], '#d7c99c', 1);
  for (let x = 78; x < 87; x += 2) line([x, 75, 21], [x, 75, 25], '#3b574a', 0.7);
  face(
    [
      [91, 82, 18.2],
      [106, 82, 18.2],
      [106, 94, 18.2],
      [91, 94, 18.2],
    ],
    '#ddd1a6',
    '#7e896f',
    0.8,
  );
  line([98, 82, 19], [98, 94, 19], '#8a9277', 0.8);
  box(76, 89, 18, 4, 4, 5, book);
  // Floor lamp with a warm pool of light.
  const [lx, ly] = project([33, 39, 0]);
  ellipse(lx, ly, 8, 3, '#4b6757', ink);
  line([33, 39, 1], [33, 39, 50], '#bac2a1', 1.6);
  const [ax, ay] = project([33, 39, 50]);
  path(
    [
      [ax - 10, ay + 5],
      [ax - 5, ay - 7],
      [ax + 5, ay - 7],
      [ax + 10, ay + 5],
    ],
    gold,
    power ? '#dbc18a' : '#9e9977',
  );
  ellipse(ax, ay + 5, 10, 2.8, power ? '#f0d69c' : '#aca98c', gold);
  // Houseplant near the open edge.
  box(150, 82, 0, 12, 12, 14, wood);
  for (let k = 0; k < 12; k++) {
    const a = k * 2.39996,
      dx = Math.cos(a) * (8 + (k % 6)),
      dy = Math.sin(a) * (6 + (k % 5)),
      z = 19 + (k % 4) * 4;
    const [x, y] = project([156 + dx, 88 + dy, z]),
      [bx, by] = project([156, 88, 13]);
    path(
      [
        [bx, by],
        [(bx + x) / 2 - 3, (by + y) / 2 - 4],
        [x, y],
        [(bx + x) / 2 + 1, (by + y) / 2 + 2],
        [bx, by],
      ],
      '#a9b994',
      k % 2 ? '#74977c' : '#426752',
      0.7,
    );
  }
  box(-3, 138, 0, 185, 3, 5, wall);
  box(179, 0, 0, 3, 141, 5, wall);
  function annotation(p: Point, end: Pixel, label: string, align: CanvasTextAlign) {
    const start = project(p),
      elbow: [number, number] = [end[0] + (align === 'left' ? 17 : -17), end[1]];
    path([start, elbow, end], '#b2bfa5', undefined, 0.75);
    ellipse(start[0], start[1], 2, 2, gold, dark);
    ctx.fillStyle = '#d3ddc9';
    ctx.textAlign = align;
    ctx.font = '11px monospace';
    ctx.fillText(label, end[0], end[1] - 6);
  }
  annotation([0, 123, 75], [48, 89], ui.window, 'left');
  annotation([165, 11, 79], [573, 106], ui.drawn, 'right');
  annotation([177, 128, 1], [541, 323], floor + ' F', 'right');
  ctx.textAlign = 'left';
}
export function Apartment({
  water = 1,
  power = true,
  floor = 14,
}: {
  water?: number;
  power?: boolean;
  floor?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const render = () => {
      const rect = el.getBoundingClientRect();
      if (!rect.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      el.width = Math.round(rect.width * dpr);
      el.height = Math.round((el.width * 390) / 620);
      const ctx = el.getContext('2d');
      if (ctx) {
        ctx.setTransform(el.width / 620, 0, 0, el.height / 390, 0, 0);
        drawRoom(ctx, water, power, floor);
      }
    };
    render();
    const observer = new ResizeObserver(render);
    observer.observe(el);
    return () => observer.disconnect();
  }, [water, power, floor]);
  return <canvas ref={ref} width="620" height="390" role="img" aria-label={ui.artAlt} />;
}
