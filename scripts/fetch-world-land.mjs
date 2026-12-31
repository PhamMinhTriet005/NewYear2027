import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '..', 'src', 'data', 'world-land.ts');
const SOURCE_URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json';

function decodeArc(topo, arcIndex) {
  const reversed = arcIndex < 0;
  const idx = reversed ? ~arcIndex : arcIndex;
  const arc = topo.arcs[idx];
  const { scale, translate } = topo.transform;
  const coords = [];
  let x = 0;
  let y = 0;
  for (const [dx, dy] of arc) {
    x += dx;
    y += dy;
    const lon = Number((x * scale[0] + translate[0]).toFixed(1));
    const lat = Number((y * scale[1] + translate[1]).toFixed(1));
    coords.push([lon, lat]);
  }
  return reversed ? coords.reverse() : coords;
}

function stitchRing(topo, ringArcs) {
  const ring = [];
  for (const arcIndex of ringArcs) {
    const pts = decodeArc(topo, arcIndex);
    for (let i = 0; i < pts.length; i += 1) {
      if (i === 0 && ring.length > 0) continue;
      ring.push(pts[i]);
    }
  }
  return ring;
}

async function main() {
  const res = await fetch(SOURCE_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Natural Earth TopoJSON: HTTP ${res.status}`);
  }
  const topo = await res.json();
  const land = topo.objects.land;
  const rings = [];

  const collectGeometry = (geom) => {
    if (geom.type === 'Polygon') {
      if (geom.arcs[0]) rings.push(stitchRing(topo, geom.arcs[0]));
    } else if (geom.type === 'MultiPolygon') {
      for (const poly of geom.arcs) {
        if (poly[0]) rings.push(stitchRing(topo, poly[0]));
      }
    } else if (geom.type === 'GeometryCollection') {
      for (const g of geom.geometries) collectGeometry(g);
    }
  };
  collectGeometry(land);

  // Filter out tiny Antarctica polar strip artifacts if desired? Keep all real landmasses >= 4 vertices!
  const cleanRings = rings.filter((r) => r.length >= 4);

  // Compact flattened pairs per ring [lon0, lat0, lon1, lat1, ...] for tiny bundle size & ultra-fast 3D projection.
  const packed = cleanRings.map((ring) => ring.flat());

  const output = `/**
 * Natural Earth 110m simplified continental land rings (Public Domain).
 * Generated reproducibly via scripts/fetch-world-land.mjs from world-atlas@2/land-110m.json.
 * Each array stores flattened [lon0, lat0, lon1, lat1, ...] coordinates in degrees.
 */
export const WORLD_LAND_RINGS: readonly (readonly number[])[] = ${JSON.stringify(packed)};
`;

  await writeFile(OUT_FILE, output, 'utf8');
  console.log(
    `Wrote ${cleanRings.length} Natural Earth land rings (${Math.round(output.length / 1024)} KB) to src/data/world-land.ts`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
