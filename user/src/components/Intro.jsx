import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Intro({ onComplete }) {
    const [stage, setStage] = useState(0);

    /*
      Animation Sequence:
      0: Initial (Hidden container)
      1: Fade container in & start Cinematic Focus Text animation.
      2: Focus Text complete -> wait, then fade out text slowly
      3: Background dissolves to reveal 3D metallic scene
    */
    useEffect(() => {
        // Start Fade In after a short pause
        const t1 = setTimeout(() => setStage(1), 200);
        return () => clearTimeout(t1);
    }, []);

    // Called when the cinematic text fully focuses
    const handleAnimationComplete = () => {
        // Only trigger this when transitioning TO stage 1 (meaning the focus finishes)
        if (stage === 1) {
            setTimeout(() => setStage(2), 700); // 0.7s pause on the perfectly clear text
            setTimeout(() => setStage(3), 2000); // Slow dissolve of background
            setTimeout(onComplete, 4000); // Fully transition out of intro
        }
    };

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
            initial={{ backgroundColor: "rgba(13, 13, 15, 1)" }}
            animate={{
                // Background waits until stage 3 to begin dissolving
                backgroundColor: stage >= 3 ? "rgba(13, 13, 15, 0)" : "rgba(13, 13, 15, 1)"
            }}
            transition={{ duration: 2, ease: "easeInOut" }}
        >
            <motion.div
                className="absolute flex items-center justify-center font-sans font-black uppercase text-[4.5rem] md:text-[6.5rem] text-white"
                animate={{
                    opacity: stage >= 2 ? 0 : (stage === 1 ? 1 : 0),
                    scale: stage >= 2 ? 1.05 : 1
                }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
            >
                {stage >= 1 && (
                    <motion.div
                        initial={{
                            filter: "blur(20px)",
                            opacity: 0,
                            scale: 0.9,
                            letterSpacing: "0.3em"
                        }}
                        animate={{
                            filter: "blur(0px)",
                            opacity: 1,
                            scale: 1,
                            letterSpacing: "-0.05em"
                        }}
                        transition={{
                            duration: 2.5,
                            ease: [0.16, 1, 0.3, 1] // Custom incredibly smooth cinematic ease-out
                        }}
                        onAnimationComplete={handleAnimationComplete}
                    >
                        WIREFRAME VISUALS
                    </motion.div>
                )}
            </motion.div>
        </motion.div>
    );
}
