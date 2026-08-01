import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";

export default function Shuffle({
    text = "Hello World",
    shuffleDirection = "right",
    duration = 0.35,
    animationMode = "evenodd",
    shuffleTimes = 1,
    ease = "power3.out",
    stagger = 0.03,
    threshold = 0.1,
    triggerOnce = true,
    triggerOnHover = false,
    respectReducedMotion = true,
    loop = false,
    loopDelay = 0,
    className = ""
}) {
    const elRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);
    const textArr = text.split("");

    useEffect(() => {
        if (!elRef.current) return;

        // Skip if reduced motion is preferred
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (respectReducedMotion && prefersReducedMotion) return;

        let ctx = gsap.context(() => {
            const spans = elRef.current.querySelectorAll("span.shuffle-char");

            // Define the animation sequence
            const playAnimation = () => {
                const tl = gsap.timeline();

                // Sort spans based on shuffleDirection
                let sortedSpans = Array.from(spans);
                if (shuffleDirection === "left") {
                    sortedSpans.reverse();
                } else if (shuffleDirection === "center") {
                    const mid = Math.floor(sortedSpans.length / 2);
                    sortedSpans.sort((a, b) => {
                        const indexA = Array.from(spans).indexOf(a);
                        const indexB = Array.from(spans).indexOf(b);
                        return Math.abs(mid - indexA) - Math.abs(mid - indexB);
                    });
                }

                // Sorting based on animationMode
                if (animationMode === "random") {
                    sortedSpans.sort(() => Math.random() - 0.5);
                }

                sortedSpans.forEach((span, index) => {
                    const originalChar = span.getAttribute("data-char");
                    if (originalChar === " ") return; // Don't animate spaces

                    // Shuffle effect using GSAP
                    tl.to(span, {
                        duration: duration,
                        delay: index * stagger,
                        ease: ease,
                        onUpdate: function () {
                            const progress = this.progress();
                            if (progress < 1) {
                                // Show random chars
                                span.innerText = chars.charAt(Math.floor(Math.random() * chars.length));
                            } else {
                                // Final char
                                span.innerText = originalChar;
                            }
                        }
                    }, 0);
                });

                if (loop) {
                    tl.call(() => {
                        setTimeout(() => {
                            if (!isHovered) playAnimation();
                        }, loopDelay);
                    });
                }
            };

            // Triggering Mechanism
            if (triggerOnHover) {
                const handleMouseEnter = () => {
                    setIsHovered(true);
                    playAnimation();
                };
                const handleMouseLeave = () => {
                    setIsHovered(false);
                };

                elRef.current.addEventListener("mouseenter", handleMouseEnter);
                elRef.current.addEventListener("mouseleave", handleMouseLeave);

                return () => {
                    elRef.current?.removeEventListener("mouseenter", handleMouseEnter);
                    elRef.current?.removeEventListener("mouseleave", handleMouseLeave);
                };
            } else {
                // Play immediately on mount
                playAnimation();
            }
        }, elRef);

        return () => ctx.revert();
    }, [text, duration, shuffleDirection, animationMode, ease, stagger, triggerOnce, triggerOnHover, respectReducedMotion, loop, loopDelay, isHovered]);

    return (
        <div ref={elRef} className={`inline-flex ${className}`}>
            {textArr.map((char, index) => (
                <span
                    key={index}
                    className="shuffle-char"
                    data-char={char}
                    style={{ whiteSpace: char === " " ? "pre" : "normal" }}
                >
                    {char}
                </span>
            ))}
        </div>
    );
}
