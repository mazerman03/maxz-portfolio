import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, PresentationControls } from "@react-three/drei";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Line,
  LineBasicMaterial,
  Object3D,
} from "three";

import useInView from "../../hooks/useInView";
import useMediaQuery from "../../hooks/useMediaQuery";

const ACCENT = "#22c55e";

/* ------------------------------------------------------------------------------------------------
 * Landscape: a BBOB-style benchmark problem. The raw Rastrigin function is shifted to an optimum
 * x*, rotated, passed through the T_osz oscillation and ill-conditioned, the way the COCO/BBOB
 * suite builds its problems from a few base functions. A (mu/mu_w, lambda) evolution strategy
 * searches it live.
 * ---------------------------------------------------------------------------------------------- */

const DOMAIN = 1.9; // search space is [-DOMAIN, DOMAIN]^2
const X_OPT = [0.75, -0.55];
const ROTATION = 0.55;
const CONDITIONING = [1, 1.4];
const RIPPLE = 3; // Rastrigin amplitude, shallow enough that the ES usually finds x*

const SIZE = 3.1; // world width of the terrain
const HEIGHT = 1.05; // world height of the tallest point
const GRID = 60; // cells per side; low enough that the facets show

// Oscillation transform from the BBOB definitions: adds smooth, irregular local structure.
function tosz(v) {
  if (v === 0) return 0;
  const h = Math.log(Math.abs(v));
  const c1 = v > 0 ? 10 : 5.5;
  const c2 = v > 0 ? 7.9 : 3.1;
  return Math.sign(v) * Math.exp(h + 0.049 * (Math.sin(c1 * h) + Math.sin(c2 * h)));
}

function objective(x, y) {
  const dx = x - X_OPT[0];
  const dy = y - X_OPT[1];
  const c = Math.cos(ROTATION);
  const s = Math.sin(ROTATION);
  const u = tosz(c * dx - s * dy) * CONDITIONING[0];
  const v = tosz(s * dx + c * dy) * CONDITIONING[1];
  return RIPPLE * (2 - Math.cos(2 * Math.PI * u) - Math.cos(2 * Math.PI * v)) + u * u + v * v;
}

const F_MAX = (() => {
  let max = 0;
  for (let i = 0; i <= GRID; i += 1) {
    for (let j = 0; j <= GRID; j += 1) {
      max = Math.max(max, objective(-DOMAIN + (2 * DOMAIN * i) / GRID, -DOMAIN + (2 * DOMAIN * j) / GRID));
    }
  }
  return max;
})();

// Search-space point -> world position on (slightly above) the surface.
const heightOf = (f) => HEIGHT * Math.pow(f / F_MAX, 0.7) - HEIGHT / 2;
const toWorld = (x, y, lift = 0) => [
  (x / DOMAIN) * (SIZE / 2),
  heightOf(objective(x, y)) + lift,
  (-y / DOMAIN) * (SIZE / 2),
];

function buildTerrain() {
  const n = GRID + 1;
  const grid = new Float32Array(n * n * 3);
  for (let i = 0; i < n; i += 1) {
    for (let j = 0; j < n; j += 1) {
      const x = -DOMAIN + (2 * DOMAIN * i) / GRID;
      const y = -DOMAIN + (2 * DOMAIN * j) / GRID;
      grid.set(toWorld(x, y), (i * n + j) * 3);
    }
  }

  // Non-indexed triangles so every face gets its own flat normal and colour (the low-poly look).
  const positions = new Float32Array(GRID * GRID * 6 * 3);
  let k = 0;
  const push = (i, j) => {
    const o = (i * n + j) * 3;
    positions[k] = grid[o];
    positions[k + 1] = grid[o + 1];
    positions[k + 2] = grid[o + 2];
    k += 3;
  };
  for (let i = 0; i < GRID; i += 1) {
    for (let j = 0; j < GRID; j += 1) {
      push(i, j);
      push(i + 1, j);
      push(i, j + 1);
      push(i + 1, j);
      push(i + 1, j + 1);
      push(i, j + 1);
    }
  }

  const colors = new Float32Array(positions.length);
  const low = new Color("#020a05");
  const high = new Color("#22c55e");
  const tmp = new Color();
  for (let t = 0; t < positions.length; t += 9) {
    const y = (positions[t + 1] + positions[t + 4] + positions[t + 7]) / 3;
    tmp.copy(low).lerp(high, Math.pow((y + HEIGHT / 2) / HEIGHT, 1.7));
    for (let v = 0; v < 3; v += 1) tmp.toArray(colors, t + v * 3);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

const LAMBDA = 20;
const MU = 6;
const SIGMA_START = 1.1;
const SIGMA_DECAY = 0.9;
const SIGMA_STOP = 0.02;
const GENERATION_SECONDS = 0.3;
const HOLD_SECONDS = 2.2;
const WEIGHTS = (() => {
  const raw = Array.from({ length: MU }, (_, i) => Math.log(MU + 0.5) - Math.log(i + 1));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((w) => w / sum);
})();

const gaussian = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const clamp = (v) => Math.max(-DOMAIN, Math.min(DOMAIN, v));
const ease = (t) => 1 - Math.pow(1 - Math.min(t, 1), 3);

function freshRun() {
  const angle = Math.random() * Math.PI * 2;
  const mean = [clamp(1.5 * Math.cos(angle)), clamp(1.5 * Math.sin(angle))];
  const population = Array.from({ length: LAMBDA }, () => [...mean]);
  return { mean, prevMean: [...mean], sigma: SIGMA_START, population, previous: population, clock: 0, hold: 0 };
}

function step(run) {
  const samples = Array.from({ length: LAMBDA }, () => {
    const p = [clamp(run.mean[0] + run.sigma * gaussian()), clamp(run.mean[1] + run.sigma * gaussian())];
    return { p, f: objective(p[0], p[1]) };
  }).sort((a, b) => a.f - b.f);

  const mean = [0, 0];
  for (let i = 0; i < MU; i += 1) {
    mean[0] += WEIGHTS[i] * samples[i].p[0];
    mean[1] += WEIGHTS[i] * samples[i].p[1];
  }
  run.previous = run.population;
  run.population = samples.map((s) => s.p);
  run.prevMean = run.mean;
  run.mean = mean;
  run.sigma *= SIGMA_DECAY;
  run.clock = 0;
}

function Optimizer({ animate }) {
  const points = useRef(null);
  const marker = useRef(null);
  const run = useRef(freshRun());
  const dummy = useMemo(() => new Object3D(), []);

  useFrame((_, delta) => {
    if (!points.current || !marker.current) return;
    const r = run.current;
    const dt = Math.min(delta, 0.1);

    if (animate) {
      if (r.sigma < SIGMA_STOP) {
        r.hold += dt;
        if (r.hold > HOLD_SECONDS) run.current = freshRun();
      } else {
        r.clock += dt;
        if (r.clock >= GENERATION_SECONDS) step(r);
      }
    }

    const t = ease(run.current.clock / (GENERATION_SECONDS * 0.8));
    const cur = run.current;
    cur.population.forEach((p, i) => {
      const q = cur.previous[i] ?? p;
      dummy.position.set(...toWorld(q[0] + (p[0] - q[0]) * t, q[1] + (p[1] - q[1]) * t, 0.07));
      dummy.updateMatrix();
      points.current.setMatrixAt(i, dummy.matrix);
    });
    points.current.instanceMatrix.needsUpdate = true;
    marker.current.position.set(
      ...toWorld(
        cur.prevMean[0] + (cur.mean[0] - cur.prevMean[0]) * t,
        cur.prevMean[1] + (cur.mean[1] - cur.prevMean[1]) * t,
        0.12,
      ),
    );
  });

  return (
    <>
      <instancedMesh ref={points} args={[undefined, undefined, LAMBDA]} frustumCulled={false}>
        <icosahedronGeometry args={[0.042, 0]} />
        <meshBasicMaterial color="#f0fdf4" />
      </instancedMesh>
      <mesh ref={marker}>
        <octahedronGeometry args={[0.075, 0]} />
        <meshBasicMaterial color="#4ade80" />
      </mesh>
    </>
  );
}

function OptimumPin() {
  const [x, y, z] = toWorld(X_OPT[0], X_OPT[1]);
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.006, 0.006, 0.6, 4]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <octahedronGeometry args={[0.04, 0]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function Landscape({ animate }) {
  const geometry = useMemo(buildTerrain, []);
  const spinner = useRef(null);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    if (animate && spinner.current) spinner.current.rotation.y += Math.min(delta, 0.1) * 0.09;
  });

  return (
    <group rotation={[0.62, 0, 0]}>
      <group ref={spinner} rotation={[0, -0.6, 0]}>
        <mesh geometry={geometry}>
          <meshStandardMaterial vertexColors flatShading roughness={0.85} metalness={0.05} side={DoubleSide} />
        </mesh>
        <mesh geometry={geometry}>
          <meshBasicMaterial color={ACCENT} wireframe transparent opacity={0.07} />
        </mesh>
        <OptimumPin />
        {animate ? <Optimizer animate={animate} /> : null}
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Attractor: the Lorenz system, integrated twice from starting points 1e-4 apart. The two
 * trajectories trace the same path for a few seconds, then separate: sensitive dependence on
 * initial conditions.
 * ---------------------------------------------------------------------------------------------- */

const SIGMA = 10;
const RHO = 28;
const BETA = 8 / 3;
const DT = 0.006;
const STEPS = 8000;
const STEPS_PER_SECOND = 300;
const SCALE = 0.068;

const lorenz = ([x, y, z]) => [SIGMA * (y - x), x * (RHO - z) - y, x * y - BETA * z];

function rk4(s) {
  const add = (a, b, h) => [a[0] + b[0] * h, a[1] + b[1] * h, a[2] + b[2] * h];
  const k1 = lorenz(s);
  const k2 = lorenz(add(s, k1, DT / 2));
  const k3 = lorenz(add(s, k2, DT / 2));
  const k4 = lorenz(add(s, k3, DT));
  return [0, 1, 2].map((i) => s[i] + (DT / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}

function trajectory(start) {
  const positions = new Float32Array(STEPS * 3);
  let s = start;
  for (let i = 0; i < STEPS; i += 1) {
    // Lorenz z is the vertical axis of the butterfly; centre it around the origin.
    positions[i * 3] = s[0] * SCALE;
    positions[i * 3 + 1] = (s[2] - 25) * SCALE;
    positions[i * 3 + 2] = s[1] * SCALE;
    s = rk4(s);
  }
  return positions;
}

function buildAttractor() {
  let s = [1, 1, 1];
  for (let i = 0; i < 1500; i += 1) s = rk4(s); // settle onto the attractor first
  return [s, [s[0] + 1e-4, s[1], s[2]]].map((start, index) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(trajectory(start), 3));
    const material = new LineBasicMaterial({
      color: index === 0 ? ACCENT : "#e5e5e5",
      transparent: true,
      opacity: index === 0 ? 0.95 : 0.6,
    });
    return new Line(geometry, material);
  });
}

function Attractor({ animate }) {
  const lines = useMemo(buildAttractor, []);
  const heads = [useRef(null), useRef(null)];
  const spinner = useRef(null);
  const clock = useRef(0);

  useEffect(
    () => () =>
      lines.forEach((line) => {
        line.geometry.dispose();
        line.material.dispose();
      }),
    [lines],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    let count = STEPS;
    let fade = 1;
    if (animate) {
      const drawSeconds = STEPS / STEPS_PER_SECOND;
      clock.current = (clock.current + dt) % (drawSeconds + 4);
      count = Math.max(2, Math.min(STEPS, Math.floor(clock.current * STEPS_PER_SECOND)));
      fade = Math.min(1, Math.max(0, drawSeconds + 4 - clock.current)); // fade out in the last second
      if (spinner.current) spinner.current.rotation.y += dt * 0.12;
    }

    lines.forEach((line, i) => {
      line.geometry.setDrawRange(0, count);
      line.material.opacity = (i === 0 ? 0.95 : 0.6) * fade;
      const head = heads[i].current;
      if (head) {
        const p = line.geometry.attributes.position.array;
        head.position.set(p[(count - 1) * 3], p[(count - 1) * 3 + 1], p[(count - 1) * 3 + 2]);
        head.material.opacity = fade;
      }
    });
  });

  return (
    <group rotation={[0.15, 0, 0]}>
      <group ref={spinner} rotation={[0, 0.5, 0]}>
        {lines.map((line, i) => (
          <group key={line.uuid}>
            <primitive object={line} />
            <mesh ref={heads[i]}>
              <icosahedronGeometry args={[0.045, 0]} />
              <meshBasicMaterial color={i === 0 ? "#4ade80" : "#ffffff"} transparent />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/* ---------------------------------------------------------------------------------------------- */

const SCENES = {
  landscape: {
    Scene: Landscape,
    camera: { position: [0, 0, 10.4], fov: 30 },
    label:
      "Animated 3D landscape of a BBOB-style rotated Rastrigin function, with an evolution strategy searching for its global minimum",
    caption: "BBOB-style rotated Rastrigin · (μ/μw, λ)-ES",
  },
  attractor: {
    Scene: Attractor,
    camera: { position: [0, 0, 8.4], fov: 30 },
    label: "Animated Lorenz attractor: two trajectories that start almost identical and drift apart",
    caption: "Lorenz system · σ=10, ρ=28, β=8/3",
  },
};

/**
 * Transparent WebGL canvas with a procedural mathematical scene (no model downloads).
 * - Renders only while on screen (frameloop pauses when scrolled away).
 * - Drag to rotate on mouse devices; on touch devices it ignores pointer input so page scrolling works.
 * - Honours prefers-reduced-motion (static scene).
 */
export default function MathCanvas({ scene = "landscape", className = "" }) {
  const config = SCENES[scene] ?? SCENES.landscape;
  const { Scene } = config;
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [ref, inView] = useInView({ rootMargin: "120px" });
  const animate = !reduceMotion;
  const canvasStyle = { touchAction: finePointer ? "none" : "auto" };

  return (
    <div
      ref={ref}
      role="img"
      aria-label={config.label}
      className={`relative h-full w-full ${finePointer ? "" : "pointer-events-none"} ${className}`}
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ ...config.camera, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={canvasStyle}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[3, 5, 2]} intensity={1.7} />
        <directionalLight position={[-4, 1.5, -3]} intensity={0.9} color={ACCENT} />
        <PresentationControls
          enabled={finePointer}
          global
          cursor={finePointer}
          snap
          speed={1.4}
          polar={[-0.2, 0.25]}
          azimuth={[-1, 1]}
        >
          <Float enabled={animate} speed={1.2} rotationIntensity={0.08} floatIntensity={0.4} floatingRange={[-0.04, 0.04]}>
            <Scene animate={animate} />
          </Float>
        </PresentationControls>
      </Canvas>
      <p
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1 right-2 font-mono text-[11px] text-muted sm:right-4"
      >
        {config.caption}
      </p>
    </div>
  );
}
