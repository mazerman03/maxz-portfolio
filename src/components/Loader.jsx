import { Html, useProgress } from "@react-three/drei";

// Suspense fallback rendered inside a <Canvas> while a model downloads.
const Loader = () => {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3" role="status" aria-live="polite">
        <span className="canvas-loader" />
        <p className="font-mono text-xs text-muted">{Math.round(progress)}%</p>
      </div>
    </Html>
  );
};

export default Loader;
