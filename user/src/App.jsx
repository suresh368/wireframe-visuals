import { Canvas } from "@react-three/fiber";
import { ScrollControls, Scroll } from "@react-three/drei";
import { Suspense, useState, useEffect } from "react";
import Scene from "./components/Scene";
import Overlay from "./components/Overlay";
import Navbar from "./components/Navbar";
import ApplicationForm from "./components/ApplicationForm";

export default function App() {
  const [introFinished, setIntroFinished] = useState(false);
  const [showApplication, setShowApplication] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIntroFinished(true);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-screen h-screen bg-cinematic-black text-white font-sans overflow-hidden">
      <Navbar introFinished={introFinished} />
      <Canvas
        shadows
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
        dpr={[1, 2]}
      >
        <color attach="background" args={["#0D0D0F"]} />
        <fog attach="fog" args={["#0D0D0F", 5, 20]} />
        <Suspense fallback={null}>
          <ScrollControls pages={7.3} damping={0.2} distance={1.2}>

            {/* 3D Environment */}
            <Scene introFinished={introFinished} />

            {/* DOM Overlay Overlay */}
            <Scroll html style={{ width: "100%", height: "100%" }}>
              <Overlay introFinished={introFinished} onApply={() => setShowApplication(true)} />
            </Scroll>

          </ScrollControls>
        </Suspense>
      </Canvas>
      {showApplication && <ApplicationForm onClose={() => setShowApplication(false)} />}
    </div>
  );
}
