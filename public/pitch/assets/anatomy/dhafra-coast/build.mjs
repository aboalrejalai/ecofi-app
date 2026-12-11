// Al Dhafra coast: a static diorama of what ECOFI protects. Desert land with dunes and a
// fenced date-palm farm fed by a groundwater tank, meeting the sea with mangroves, an
// island and a reef sensor; a satellite overhead watches the whole strip.
//   node build.mjs --audit          proves the geometry (must end "audit passed")
//   node build.mjs --svg [--light]  writes dhafra-coast(-light).svg for the slide
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "/home/claude/aboalrejalai/kickoff-slides/resources/engine/anatomy/kit/iso-kit.mjs";
import * as A from "/home/claude/aboalrejalai/kickoff-slides/resources/engine/anatomy/kit/audit.mjs";
import * as S from "/home/claude/aboalrejalai/kickoff-slides/resources/engine/anatomy/kit/scene.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv;
const theme = argv.includes("--light") ? "light" : "dark";
const WIDTH = 640;
const HEIGHT = 420;

const SITE = { x: -70, y: -45, w: 140, d: 90 };
const SAT = [-6, -30, 40];
const P = k.fitProjection([...k.boxCorners(SITE, -4, 0), [SAT[0], SAT[1], SAT[2] + 6]], WIDTH, HEIGHT, { pad: 20, azimuth: 45 });

const R = A.recorder(P);
const sc = S.scene(P, { recorder: R, settle: A.settle });

// ---- land (desert) and sea, side by side, tops flush at z = 0
const TANK = [-44, 4];
const irrigation = S.route([TANK[0] + 4, TANK[1], 0], [-34, 26, 0], { via: [[-34, TANK[1]]] });
const feed = S.route([TANK[0] + 4, TANK[1], 0], [-34, -6, 0], { via: [[-36, TANK[1]]] });
sc.add(S.ground(P, { id: "stand.land", at: [-25, 0], w: 90, d: 90, h: 4, grid: 0, decals: S.routeSvg(irrigation, P, { tone: "lo", dashed: true }) + S.routeSvg(feed, P, { tone: "lo", dashed: true }) }));
sc.add(S.water(P, { id: "sea", at: [45, 0], w: 50, d: 90, h: 4, ripples: 22, rippleTone: "blue" }));

// ---- desert dunes on the inland edge
sc.add(S.terraces(P, { id: "dune1", at: [-56, -30], w: 22, d: 18, steps: 3, rise: 1.6 }));
sc.add(S.terraces(P, { id: "dune2", at: [-58, 32], w: 18, d: 16, steps: 2, rise: 1.6 }));

// ---- the date-palm farm: a fenced plot with rows of palms
const palms = [];
for (const x of [-28, -19, -10, -1]) for (const y of [-6, 4, 14, 24]) palms.push([x, y]);
palms.forEach(([x, y], i) => sc.add(S.tree(P, { id: `palm${i}`, at: [x, y], h: 8, style: "round", tone: "mid" })));
sc.add(S.fence(P, { id: "fenceN", at: [-14, -13], len: 36, pitch: 6 }));
sc.add(S.fence(P, { id: "fenceS", at: [-14, 31], len: 36, pitch: 6 }));

// ---- the water that keeps it alive: groundwater tank (the one accent) and a salinity sensor
sc.add(S.tank(P, { id: "groundwater", at: TANK, r: 3.6, h: 7.5, cone: 1.4, lit: true }));
sc.add(S.sensorPole(P, { id: "ec-sensor", at: [-36, -20], h: 9 }));

// ---- the shore: mangroves at the water's edge, an island, a reef water sensor
for (const [i, [x, y]] of [[25, 8], [28, 16], [25, 22], [29, 28], [26, 34]].entries()) sc.add(S.tree(P, { id: `mangrove${i}`, at: [x, y], h: 4.6, style: "round", tone: "mid" }));
sc.add(S.rock(P, { id: "island", at: [52, -26], size: 6, tone: "mid" }));
sc.add(S.shrub(P, { id: "island.shrub", at: [46, -20], r: 1.6 }));
sc.add(S.sensorPole(P, { id: "water-sensor", at: [50, 20], h: 7 }));
for (const [i, [x, y]] of [[60, 30], [56, 36]].entries()) sc.add(S.rock(P, { id: `reef${i}`, at: [x, y], size: 1.6 }));

// ---- monitoring from orbit
sc.add(S.satellite(P, { id: "sentinel", at: SAT, size: 2.4 }));

const body = sc.build();
A.auditOrExit(R, P);
if (argv.includes("--audit")) process.exit(process.exitCode ?? 0);

const LABEL = "The Al Dhafra coast as a small diorama: desert land with dunes and a fenced date-palm farm fed by a groundwater tank and watched by a salinity sensor, meeting the sea where mangroves line the shore, a rocky island stands offshore and a water-quality sensor stands over the reef; a satellite passes overhead.";
if (argv.includes("--svg")) {
  const name = theme === "light" ? "dhafra-coast-light.svg" : "dhafra-coast.svg";
  writeFileSync(join(HERE, name), k.figureSvg({ width: WIDTH, height: HEIGHT, label: LABEL, body, standalone: theme }));
  console.log("wrote", name);
}
if (argv.includes("--pins")) {
  // screen positions (percent of the figure) for the slide's pins
  const pts = { sea: [62, -6, 0], island: [52, -26, 5], mangroves: [27, 22, 4], dunes: [-56, -30, 5], farm: [-14, 9, 8], groundwater: [TANK[0], TANK[1], 8], sensor: [-36, -20, 9], satellite: SAT, reefSensor: [50, 20, 7] };
  for (const [n, w] of Object.entries(pts)) { const [x, y] = k.iso(w, P); console.log(n, (100 * x / WIDTH).toFixed(1), (100 * y / HEIGHT).toFixed(1)); }
}
