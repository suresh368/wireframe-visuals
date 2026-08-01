import { Environment, Float, Center, Text3D, useScroll } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import Swirl from "./Swirl";

export default function Scene({ introFinished }) {
    const scroll = useScroll();
    const groupRef = useRef();
    const lightRef = useRef();

    // Scroll driven camera movements
    useFrame(({ camera }) => {
        const offset = scroll.offset;

        // Smooth scroll offset translation
        camera.position.z = 5 + offset * 10;
        camera.position.y = -offset * 35; // Move down the length of the swirl

        // Look ahead slightly based on offset
        camera.lookAt(0, -offset * 35, 0);

        // Light moves slightly
        if (lightRef.current) {
            lightRef.current.position.y = -offset * 35 + 10;
            lightRef.current.position.z = 10 + Math.sin(offset * 10) * 5;
        }
    });

    return (
        <group ref={groupRef}>
            {/* Lighting */}
            <ambientLight intensity={0.5} color="#BFBFBF" />
            <directionalLight ref={lightRef} position={[5, 10, 5]} intensity={3} color="#ffffff" castShadow />
            <pointLight position={[-5, 5, 0]} intensity={5} color="#E10600" distance={15} /> {/* Bold Accent */}

            {/* Realistic reflections */}
            <Environment preset="studio" />

            {/* The Central Metallic Swirl */}
            <Swirl />

            {/* Objects along the journey - Only show after swirl intro */}
            {introFinished && (
                <>
                    <ServicesFloatingObjects positionY={-8.5} />
                    <Stats3DNumbers positionY={-24.5} />
                    <PortfolioFrames positionY={-29.5} />
                </>
            )}
        </group>
    );
}

function ServicesFloatingObjects({ positionY }) {
    const group = useRef();

    // They float and rotate slightly
    useFrame(({ clock }) => {
        group.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.2) * 0.1;
    });

    return (
        <group ref={group} position={[0, positionY, -4]}>
            {/* Service 1 */}
            <Float speed={2} rotationIntensity={1} floatIntensity={1}>
                <mesh position={[-3, 0, 0]} receiveShadow castShadow>
                    <boxGeometry args={[1, 1, 1]} />
                    <meshStandardMaterial color="#111111" metalness={0.8} roughness={0.2} />
                </mesh>
            </Float>
            {/* Service 2 */}
            <Float speed={1.5} rotationIntensity={1.5} floatIntensity={2}>
                <mesh position={[3, 1, 1]} receiveShadow castShadow>
                    <sphereGeometry args={[0.7, 32, 32]} />
                    <meshStandardMaterial color="#111111" metalness={0.8} roughness={0.2} />
                </mesh>
            </Float>
            {/* Service 3 */}
            <Float speed={2.5} rotationIntensity={0.5} floatIntensity={1.5}>
                <mesh position={[0, -2, -1]} receiveShadow castShadow>
                    <torusGeometry args={[0.5, 0.2, 16, 100]} />
                    <meshStandardMaterial color="#E10600" metalness={0.6} roughness={0.4} />
                </mesh>
            </Float>
        </group>
    );
}

function Stats3DNumbers({ positionY }) {
    // We use simple large meshes to simulate 3D numbers if Text3D needs font json
    return (
        <group position={[0, positionY, -5]}>
            <Float speed={1} rotationIntensity={0.5} floatIntensity={0.5}>
                <mesh position={[-4, 0, 0]} receiveShadow castShadow>
                    <cylinderGeometry args={[0.5, 0.5, 2, 32]} />
                    <meshStandardMaterial color="#BFBFBF" metalness={0.9} roughness={0.1} />
                </mesh>
                <mesh position={[0, 0, 0]} receiveShadow castShadow>
                    <torusGeometry args={[0.8, 0.3, 16, 100]} />
                    <meshStandardMaterial color="#BFBFBF" metalness={0.9} roughness={0.1} />
                </mesh>
                <mesh position={[4, 0, 0]} receiveShadow castShadow>
                    <torusGeometry args={[0.8, 0.3, 16, 100]} />
                    <meshStandardMaterial color="#BFBFBF" metalness={0.9} roughness={0.1} />
                </mesh>
            </Float>
        </group>
    );
}

function PortfolioFrames({ positionY }) {
    return (
        <group position={[0, positionY, -5]}>
            <Float speed={1.2} rotationIntensity={0.2} floatIntensity={1}>
                <group position={[-3, 0, 0]}>
                    <mesh castShadow receiveShadow>
                        <boxGeometry args={[2.5, 3.5, 0.2]} />
                        <meshStandardMaterial color="#111111" metalness={0.7} roughness={0.3} />
                    </mesh>
                </group>
            </Float>

            <Float speed={0.8} rotationIntensity={0.4} floatIntensity={1.5}>
                <group position={[3, 1, 1]}>
                    <mesh castShadow receiveShadow>
                        <boxGeometry args={[3.5, 2.5, 0.2]} />
                        <meshStandardMaterial color="#111111" metalness={0.7} roughness={0.3} />
                    </mesh>
                </group>
            </Float>
        </group>
    );
}
