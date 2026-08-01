import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useScroll } from '@react-three/drei';
import * as THREE from 'three';

export default function Swirl() {
    const meshRef = useRef();
    const materialRef = useRef();
    const scroll = useScroll();

    // Create a long, winding curve for the swirl
    const curve = useMemo(() => {
        const points = [];
        const height = 65; // Extended vertical span
        const loops = 6;
        for (let i = 0; i <= 200; i++) {
            const t = i / 200;
            // Asymmetrical winding
            const x = Math.sin(t * Math.PI * 2 * loops) * (2 + Math.cos(t * Math.PI * 4));
            const z = Math.cos(t * Math.PI * 2 * loops) * (2 + Math.sin(t * Math.PI * 3));
            const y = -t * height + 15; // Starts at +15 and goes down to -50
            points.push(new THREE.Vector3(x, y, z));
        }
        return new THREE.CatmullRomCurve3(points);
    }, []);

    useFrame((state) => {
        const offset = scroll.offset; // 0 to 1

        // Deform and rotate based on scroll
        if (meshRef.current) {
            meshRef.current.position.y = offset * 5; // Reduced vertical push to keep it to the end
            meshRef.current.rotation.y = offset * Math.PI * 2;
            meshRef.current.rotation.x = Math.sin(offset * Math.PI) * 0.5;

            // Subtle organic breathing
            const time = state.clock.getElapsedTime();
            meshRef.current.scale.x = 1 + Math.sin(time * 0.5) * 0.05;
            meshRef.current.scale.z = 1 + Math.cos(time * 0.6) * 0.05;
        }

        if (materialRef.current) {
            // Fade softly near the footer, but do not disappear completely
            const scrollFade = 1 - (Math.pow(offset, 4) * 0.8);

            // Intro Reveal logic: fade in from 0 to 1 over first 1.0 seconds
            const time = state.clock.getElapsedTime();
            const revealFactor = Math.min(time / 1.0, 1);

            materialRef.current.opacity = scrollFade * revealFactor;
        }
    });

    return (
        <mesh ref={meshRef} receiveShadow castShadow>
            <tubeGeometry args={[curve, 512, 0.4, 32, false]} />
            <meshStandardMaterial
                ref={materialRef}
                color="#ffffff"
                metalness={1}
                roughness={0.15}
                envMapIntensity={2}
                transparent
                opacity={0}
            />
        </mesh>
    );
}
