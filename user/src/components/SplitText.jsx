import { useSprings, animated } from '@react-spring/web';
import { useEffect, useRef, useState } from 'react';

export default function SplitText({
    text = '',
    className = '',
    delay = 50,
    duration = 1000,
    ease = 'easeOutCubic',
    splitType = 'chars', // 'chars' | 'words'
    from = { opacity: 0, y: 40 },
    to = { opacity: 1, y: 0 },
    threshold = 0.1,
    rootMargin = '-100px',
    textAlign = 'center',
    onLetterAnimationComplete,
    showCallback = false,
}) {
    const elements = splitType === 'words' ? text.split(' ') : text.split('');
    const [inView, setInView] = useState(false);
    const ref = useRef();

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.unobserve(entry.target);
                }
            },
            { threshold, rootMargin }
        );

        if (ref.current) observer.observe(ref.current);
        return () => observer.disconnect();
    }, [threshold, rootMargin]);

    const springs = useSprings(
        elements.length,
        elements.map((_, i) => ({
            from,
            to: inView ? to : from,
            delay: i * delay,
            config: { duration },
            onRest: () => {
                if (i === elements.length - 1 && onLetterAnimationComplete && inView && showCallback) {
                    onLetterAnimationComplete();
                }
            },
        }))
    );

    return (
        <div ref={ref} className={`inline-block ${className}`} style={{ textAlign }}>
            {springs.map((props, i) => (
                <animated.span
                    key={i}
                    style={props}
                    className="inline-block"
                >
                    {elements[i] === ' ' ? '\u00A0' : elements[i]}
                    {splitType === 'words' && i < elements.length - 1 ? '\u00A0' : ''}
                </animated.span>
            ))}
        </div>
    );
}
