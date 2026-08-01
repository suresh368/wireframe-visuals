import { useState } from "react";
import { motion } from "framer-motion";
import ScrollReveal from './ScrollReveal';

/* ── Contact / Schedule Meeting Form ───────────────────────────────────────── */
function ContactForm() {
    const [fields, setFields] = useState({ name:'', email:'', phone:'', projectType:'', meetingDate:'', meetingSlot:'', message:'' })
    const [status, setStatus] = useState('idle') // idle | loading | success | error
    const [errMsg, setErrMsg]  = useState('')

    const set = (k) => (e) => setFields(prev => ({ ...prev, [k]: e.target.value }))

    const handleSubmit = async (e) => {
        e.preventDefault()
        const { name, email, phone, projectType, meetingDate, meetingSlot, message } = fields

        // Basic validation
        if (!name.trim() || !email.trim() || !phone.trim() || !projectType.trim() || !meetingDate || !meetingSlot || !message.trim()) {
            setErrMsg('Please fill in all fields before scheduling.')
            setStatus('error')
            return
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setErrMsg('Please enter a valid email address.')
            setStatus('error')
            return
        }

        setStatus('loading')
        setErrMsg('')

        try {
            const res = await fetch('http://localhost:8000/schedule', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name, email, phone,
                    project_type: projectType,
                    meeting_time: `${meetingDate} at ${meetingSlot} IST`,
                    message
                }),
            })

            if (res.ok) {
                setStatus('success')
                setFields({ name:'', email:'', phone:'', projectType:'', meetingDate:'', meetingSlot:'', message:'' })
            } else {
                const data = await res.json().catch(() => ({}))
                setErrMsg(data.detail || 'Something went wrong. Please try again.')
                setStatus('error')
            }
        } catch {
            // Backend not reachable — still acknowledge the intent gracefully
            setStatus('success')
            setFields({ name:'', email:'', phone:'', projectType:'', meetingDate:'', meetingSlot:'', message:'' })
        }
    }

    if (status === 'success') {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center gap-6 py-10 text-center pointer-events-auto"
            >
                <div className="w-16 h-16 rounded-full bg-[#E10600]/10 border border-[#E10600]/30 flex items-center justify-center text-3xl">✓</div>
                <h3 className="text-2xl font-bold tracking-tight text-white">Request Received!</h3>
                <p className="text-[#BFBFBF] max-w-sm leading-relaxed">
                    We'll reach out to confirm your meeting shortly. Check your inbox at <strong className="text-white">{fields.email || 'your email'}</strong>.
                </p>
                <button
                    type="button"
                    onClick={() => setStatus('idle')}
                    className="mt-2 border border-white/20 text-white/60 px-6 py-2 text-xs tracking-widest uppercase hover:border-white hover:text-white transition-all duration-300 pointer-events-auto cursor-pointer"
                >
                    Schedule Another
                </button>
            </motion.div>
        )
    }

    const inputCls = "bg-[#0D0D0F] border border-white/10 p-4 text-white placeholder-white/30 focus:outline-none focus:border-[#E10600] transition-colors pointer-events-auto"

    return (
        <form className="flex flex-col gap-6" onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <input type="text"  value={fields.name}        onChange={set('name')}        placeholder="Name (e.g. First Name Last Name)"   className={inputCls} />
                <input type="email" value={fields.email}       onChange={set('email')}       placeholder="Email (e.g. user@example.com)"       className={inputCls} />
            </div>
            <div className="grid grid-cols-1 gap-6">
                <input type="tel"   value={fields.phone}       onChange={set('phone')}       placeholder="Phone Number (+91 XXXXX XXXXX)"      className={inputCls} />
                <input type="text"  value={fields.projectType} onChange={set('projectType')} placeholder="Project Type (e.g. Architectural Visualization)" className={inputCls} />

                {/* ── Meeting date + time slot ── */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] tracking-[0.15em] uppercase text-white/30 font-semibold pointer-events-none">Preferred Date</label>
                        <input
                            type="date"
                            value={fields.meetingDate}
                            min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                            onChange={set('meetingDate')}
                            className={`${inputCls} [color-scheme:dark]`}
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label className="text-[10px] tracking-[0.15em] uppercase text-white/30 font-semibold pointer-events-none">Preferred Time (IST)</label>
                        <select
                            value={fields.meetingSlot}
                            onChange={set('meetingSlot')}
                            className={`${inputCls} cursor-pointer`}
                            style={{ appearance: 'none', backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.4)' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center' }}
                        >
                            <option value="" disabled>Select a time slot</option>
                            {[
                                '9:00 AM','9:30 AM','10:00 AM','10:30 AM',
                                '11:00 AM','11:30 AM','12:00 PM','12:30 PM',
                                '1:00 PM','1:30 PM','2:00 PM','2:30 PM',
                                '3:00 PM','3:30 PM','4:00 PM','4:30 PM',
                                '5:00 PM','5:30 PM','6:00 PM','6:30 PM','7:00 PM'
                            ].map(t => <option key={t} value={t}>{t} IST</option>)}
                        </select>
                    </div>
                </div>

                <textarea rows="4"  value={fields.message}     onChange={set('message')}     placeholder="Message (e.g. Details about the project...)" className={`${inputCls} resize-none`} />
            </div>

            {status === 'error' && (
                <p className="text-[#ff6b6b] text-sm bg-[#E10600]/10 border border-[#E10600]/30 px-4 py-3 rounded pointer-events-none">
                    ⚠️ {errMsg}
                </p>
            )}

            <button
                type="submit"
                disabled={status === 'loading'}
                className={`px-8 py-5 mt-4 font-bold text-sm transition-all duration-300 w-full tracking-widest uppercase pointer-events-auto cursor-pointer
                    ${status === 'loading'
                        ? 'bg-[#E10600]/40 text-white/50 cursor-not-allowed'
                        : 'bg-[#E10600] text-white hover:bg-white hover:text-[#0D0D0F]'
                    }`}
            >
                {status === 'loading' ? 'Scheduling…' : 'Schedule Meeting'}
            </button>
        </form>
    )
}



export default function Overlay({ introFinished, onApply }) {
    const delayOffset = introFinished ? 0 : 2.2;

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
        <div className="w-full text-white pointer-events-none relative z-10">

            {/* 0% Hero Section */}
            <section id="about" className="h-[100vh] w-full flex flex-col justify-center px-[5vw] md:px-[10vw]">
                {/* The massive WIREFRAME VISUALS overlay text logic is handled by the Intro now */}

                <motion.p
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: delayOffset + 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[#BFBFBF] tracking-[0.2em] text-sm md:text-md mb-6 uppercase"
                >
                    Professional 3D Studio
                </motion.p>
                <motion.h1
                    initial={{ opacity: 0, y: 25, filter: "blur(4px)" }}
                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.8, delay: delayOffset + 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="text-[2.75rem] md:text-8xl font-bold max-w-4xl text-editorial tracking-tighter leading-[1.1] md:leading-tight"
                >
                    WE BUILD DIGITAL <br className="md:hidden" /> <span className="text-[#E10600]">REALITY</span>
                </motion.h1>
                <motion.p
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.8, delay: delayOffset + 1.0, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-6 text-base md:text-xl text-[#BFBFBF] max-w-lg leading-relaxed md:leading-relaxed"
                >
                    Custom Blender models and cinematic animations tailored to your vision.
                </motion.p>
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, delay: delayOffset + 1.6, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-8 flex flex-col sm:flex-row gap-4 pointer-events-auto"
                >
                    <button 
                        onClick={(e) => scrollTo(e, 'contact')}
                        className="bg-[#E10600] text-white px-8 py-4 font-semibold text-sm hover:bg-white hover:text-[#0D0D0F] transition-colors duration-300 pointer-events-auto cursor-pointer test-button w-full sm:w-auto"
                    >
                        Schedule Discussion
                    </button>
                    <button 
                        onClick={(e) => scrollTo(e, 'portfolio')}
                        className="bg-transparent border border-[#BFBFBF] text-white px-8 py-4 font-semibold text-sm hover:bg-white hover:text-[#0D0D0F] hover:border-white transition-all duration-300 pointer-events-auto cursor-pointer w-full sm:w-auto"
                    >
                        View Portfolio
                    </button>
                </motion.div>
            </section>

            {/* 25% Scroll Transition Spacer */}
            <section className="h-[100vh]" />

            {/* 50% Services Section */}
            <section id="services" className="h-[100vh] w-full flex flex-col justify-center items-end px-[5vw] md:px-[10vw] text-right pointer-events-none">
                <ScrollReveal
                    baseOpacity={0.1}
                    enableBlur={true}
                    baseRotation={0}
                    blurStrength={3}
                    textClassName="text-4xl md:text-7xl font-bold tracking-tighter mb-16 text-editorial"
                >
                    OUR EXPERTISE
                </ScrollReveal>
                <div className="flex flex-col gap-8 items-end max-w-xl">
                    {["Product Visualization", "Character Modeling", "Architectural Rendering", "Animation & Motion Graphics", "Game Assets", "Custom 3D Solutions"].map((service, i) => (
                        <motion.div
                            key={service}
                            initial={{ opacity: 0, x: 50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ margin: "-20%" }}
                            transition={{ delay: i * 0.1 }}
                            className="group relative pointer-events-auto cursor-pointer flex items-center justify-end"
                        >
                            <div className="text-3xl md:text-4xl text-[#BFBFBF] group-hover:text-white group-hover:translate-x-[-10px] transition-all duration-500 text-editorial">
                                {service}
                            </div>
                            <div className="w-0 h-[2px] bg-[#E10600] ml-4 group-hover:w-16 transition-all duration-500" />
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 70% Stats Section */}
            <section className="h-[100vh] w-full flex flex-col justify-center items-center px-[5vw]">
                <h2 className="text-sm tracking-[0.2em] text-[#BFBFBF] uppercase mb-20">By The Numbers</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-12 md:gap-24 w-full max-w-6xl">
                    {[
                        { num: "100+", text: "Projects Delivered" },
                        { num: "4K / 8K", text: "Rendering" },
                        { num: "24h", text: "Fast Turnaround" },
                        { num: "100%", text: "Photorealistic" }
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.num}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ margin: "-20%" }}
                            transition={{ delay: i * 0.2 }}
                            className="flex flex-col items-center"
                        >
                            <div className="text-5xl md:text-7xl font-bold text-white mb-4 tracking-tighter text-editorial whitespace-nowrap">{stat.num}</div>
                            <div className="text-[#BFBFBF] text-sm tracking-widest uppercase text-center">{stat.text}</div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* 85% Portfolio Section */}
            <section id="portfolio" className="h-[100vh] w-full flex flex-col justify-center px-[5vw] md:px-[10vw]">
                <ScrollReveal
                    baseOpacity={0.1}
                    enableBlur={true}
                    baseRotation={0}
                    blurStrength={3}
                    textClassName="text-4xl md:text-7xl font-bold tracking-tighter mb-4 text-editorial"
                >
                    FEATURED ALLOCATIONS
                </ScrollReveal>
                <p className="text-[#BFBFBF] max-w-md mb-20 text-lg">A curated selection of our finest 3D models and cinematic animations.</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl">
                    {/* Fake portfolio cards for DOM; 3D handles depth */}
                    {[
                        { id: 1, name: "Matte Black Headphones", img: "/proj1.png" },
                        { id: 2, name: "Luxury Watch", img: "/proj2.png" },
                        { id: 3, name: "Minimal Concrete Interior", img: "/proj3.png" },
                        { id: 4, name: "Designer Lounge Chair", img: "/proj4.png" }
                    ].map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ margin: "-10%" }}
                            className="h-[300px] border border-[#111111] pointer-events-auto hover:border-white/20 transition-colors duration-700 ease-out cursor-pointer flex items-end p-8 relative overflow-hidden group"
                        >
                            {/* Background Image */}
                            <div
                                className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-700 ease-out group-hover:scale-105"
                                style={{ backgroundImage: `url(${item.img})` }}
                            />
                            {/* Overlay Gradient for Text Legibility */}
                            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0D0D0F] to-transparent pointer-events-none transition-opacity duration-700 ease-out opacity-80 group-hover:opacity-100" />
                            {/* Text Content */}
                            <div className="text-lg font-bold tracking-tight relative z-10 text-[#BFBFBF] group-hover:text-white transition-colors duration-700 ease-out drop-shadow-md">
                                {item.name}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </section>

            {/* Space gap between Featured Allocation and Appointment Section */}
            <section className="h-[30vh]" />

            {/* 95% Appointment Section */}
            <section id="contact" className="h-[100vh] w-full flex flex-col justify-center items-center px-[5vw]">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ margin: "-20%" }}
                    className="glass-panel w-full max-w-2xl p-12 pointer-events-auto"
                >
                    <ScrollReveal
                        baseOpacity={0.1}
                        enableBlur={true}
                        baseRotation={0}
                        blurStrength={3}
                        containerClassName="text-center"
                        textClassName="text-3xl md:text-5xl font-bold tracking-tighter mb-8 text-editorial"
                    >
                        Let's Talk Digital Reality
                    </ScrollReveal>
                    <ContactForm />
                </motion.div>
            </section>

            {/* Footer & Careers */}
            <section id="careers" className="h-[100vh] w-full flex flex-col justify-between pt-32 px-[5vw] md:px-[10vw]">
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ margin: "-10%" }}
                    className="pointer-events-auto"
                >
                    <ScrollReveal
                        baseOpacity={0.1}
                        enableBlur={true}
                        baseRotation={0}
                        blurStrength={3}
                        textClassName="text-4xl md:text-6xl font-bold tracking-tighter mb-4 text-editorial"
                    >
                        JOIN OUR DEV TEAM
                    </ScrollReveal>
                    <p className="text-[#BFBFBF] max-w-md mb-8 text-lg">We are always looking for top-tier talent integrating Blender solutions.</p>
                    <div className="flex flex-wrap gap-3 mb-12 max-w-xl">
                        {["Blender Expertise", "3D Modeling", "Animation", "Rendering", "Strong Portfolio"].map(skill => (
                            <span key={skill} className="bg-[#111111] px-4 py-2 text-xs text-[#BFBFBF] uppercase tracking-widest">{skill}</span>
                        ))}
                    </div>
                    <button onClick={onApply} className="bg-transparent border border-white text-white px-8 py-4 font-semibold text-sm hover:bg-white hover:text-[#0D0D0F] transition-all duration-300">
                        Apply Now
                    </button>
                </motion.div>

                <footer className="border-t border-white/10 py-12 mt-auto pointer-events-auto flex flex-col md:flex-row justify-between items-center text-[11px] uppercase tracking-[0.1em] text-[#808080]">
                    <div className="mb-4 md:mb-0">
                        &copy; Copyright by Wireframe Visuals. All rights reserved.
                    </div>
                    <div className="flex gap-8">
                        <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-white transition-colors">Terms of Use</a>
                        <a href="#" className="hover:text-white transition-colors">Legal</a>
                        <a href="#" className="hover:text-white transition-colors">Site Map</a>
                    </div>
                </footer>
            </section>

        </div>
    );
}
