import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, PresentationControls, useGLTF } from "@react-three/drei";
import { Box3, Vector3 } from "three";

import CanvasLoader from "../Loader";
import useInView from "../../hooks/useInView";
import useMediaQuery from "../../hooks/useMediaQuery";

const BASE = import.meta.env.BASE_URL;
const ACCENT = "#22c55e";

// Pieces from "A Beautiful Game" (ASWF / Ed Mackey, CC BY 4.0); see /public/models/CREDITS.md.
const MODELS = {
  knight: {
    url: `${BASE}models/knight.glb`,
    height: 2.4,
    yaw: 1.2, // starts close to its profile, the most recognisable view

    label: "3D model of a dark green marble chess knight",
  },
  king: {
    url: `${BASE}models/king.glb`,
    height: 2.7,
    yaw: 0.4,
    label: "3D model of a dark green marble chess king",
  },
};

function Piece({ url, height, yaw, spin }) {
  const { scene } = useGLTF(url);
  const spinner = useRef(null);

  // Normalise any piece to the same height, centred on the Y axis. The raw bounds are cached on
  // first load, before the scene gets parented under our scaled group.
  const fit = useMemo(() => {
    if (!scene.userData.rawBounds) scene.userData.rawBounds = new Box3().setFromObject(scene);
    const box = scene.userData.rawBounds;
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const scale = height / size.y;
    return {
      scale,
      position: [-center.x * scale, -box.min.y * scale - height / 2, -center.z * scale],
    };
  }, [scene, height]);

  useEffect(() => {
    scene.traverse((obj) => {
      if (!obj.isMesh) return;
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      materials.forEach((material) => {
        material.envMapIntensity = 1.6;
      });
    });
  }, [scene]);

  useFrame((_, delta) => {
    // Clamp delta so the piece doesn't jump after the render loop was paused off-screen.
    if (spin && spinner.current) spinner.current.rotation.y += Math.min(delta, 0.1) * spin;
  });

  return (
    <group rotation={[0, yaw, 0]}>
      <group ref={spinner}>
        <group scale={fit.scale} position={fit.position}>
          <primitive object={scene} />
        </group>
      </group>
    </group>
  );
}

function Studio() {
  // Procedural studio lighting rendered once into an environment map (no HDRI download):
  // a white key softbox plus two green strip lights that draw rim highlights on the marble.
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={3} color="#ffffff" position={[2.5, 3, 4]} scale={[3.5, 3.5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={7} color={ACCENT} position={[-4, 0.5, -1.5]} scale={[0.7, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={4.5} color={ACCENT} position={[4, 1, -2.5]} scale={[0.7, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="ring" intensity={1.2} color="#ffffff" position={[0, 5, 0]} scale={3} target={[0, 0, 0]} />
    </Environment>
  );
}

/**
 * Transparent WebGL canvas with a slowly turning chess piece.
 * - Renders only while on screen (frameloop pauses when scrolled away).
 * - Drag to rotate on mouse devices; on touch devices it ignores pointer input so page scrolling works.
 * - Honours prefers-reduced-motion (no spin / float).
 */
export default function ChessCanvas({ model = "knight", className = "" }) {
  const config = MODELS[model] ?? MODELS.knight;
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const [ref, inView] = useInView({ rootMargin: "120px" });
  const animate = !reduceMotion;
  // Drag-to-rotate binds to the canvas wrapper; touch-action none keeps it smooth on touchscreen laptops.
  const canvasStyle = { touchAction: finePointer ? "none" : "auto" };

  return (
    <div
      ref={ref}
      role="img"
      aria-label={config.label}
      className={`h-full w-full ${finePointer ? "" : "pointer-events-none"} ${className}`}
    >
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.4, 7], fov: 28, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={canvasStyle}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.6} />
        <directionalLight position={[-3, 2, -3]} intensity={0.6} color={ACCENT} />
        <Suspense fallback={<CanvasLoader />}>
          <PresentationControls
            enabled={finePointer}
            global
            cursor={finePointer}
            snap
            speed={1.4}
            polar={[-0.2, 0.25]}
            azimuth={[-1, 1]}
          >
            <Float enabled={animate} speed={1.4} rotationIntensity={0.12} floatIntensity={0.6} floatingRange={[-0.05, 0.05]}>
              <Piece url={config.url} height={config.height} yaw={config.yaw} spin={animate ? 0.22 : 0} />
            </Float>
          </PresentationControls>
          <Studio />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODELS.knight.url);
