import { motion } from "framer-motion";

export default function Navbar({ introFinished }) {
    const delay = introFinished ? 0 : 2.2;

    const scrollTo = (e, id) => {
        e.preventDefault();
        const el = document.getElementById(id);
        if (!el) return;

        // Find the react-three-drei native scroll container
        const scrollContainer = Array.from(document.querySelectorAll('div')).find(
            d => (d.style.overflow === 'auto' || d.style.overflowY === 'auto') && d.style.position === 'absolute'
        );

        if (scrollContainer) {
            // @react-three/drei ScrollControls uses distance and pages scaling
            // Our App.jsx has: pages={7.3} distance={1.2}
            const pages = 7.3;
            const distance = 1.2;
            const multiplier = (pages * distance - 1) / (pages - 1);
            
            // Get the precise offset regardless of current visual transformer
            const overlayRoot = el.closest('.z-10') || el.parentElement;
            const rootRect = overlayRoot.getBoundingClientRect();
            const elRect = el.getBoundingClientRect();
            const offsetTop = elRect.top - rootRect.top;

            scrollContainer.scrollTo({
                top: offsetTop * multiplier,
                behavior: 'smooth'
            });
        }
    };

    return (
        <motion.nav
            className="fixed top-0 left-0 w-full z-50 flex items-center justify-between px-6 md:px-10 py-6 mix-blend-difference"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut", delay }}
        >
            <div className="text-xl font-bold tracking-tighter uppercase font-sans">
                <span className="text-white">WIREFRAME</span>
                <span className="text-[#E10600] ml-1">VISUALS</span>
            </div>

            {/* Navigation links removed */}

            <button
                onClick={(e) => scrollTo(e, 'contact')}
                className="px-5 py-2 text-sm bg-transparent border border-white/20 hover:border-white transition-all rounded text-white hover:bg-white hover:text-[#0D0D0F] cursor-pointer"
            >
                Contact Us
            </button>
        </motion.nav>
    );
}
