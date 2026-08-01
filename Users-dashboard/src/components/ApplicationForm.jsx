import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ApplicationForm({ onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    location: "India",
    role: "3D Generalist",
    experience: "",
    portfolio: "",
    showreel: "",
    message: "",
  });
  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState("");
  const [serverError, setServerError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setResume(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("submitting");

    const data = new FormData();
    Object.keys(formData).forEach((key) => {
      let val = formData[key];
      if (key === "showreel" && !val.trim()) val = "None provided";
      data.append(key, val);
    });
    if (resume) {
      data.append("resume_file", resume);
    }

    try {
      const response = await fetch("http://localhost:8000/apply", {
        method: "POST",
        body: data,
      });

      if (response.ok) {
        setStatus("success");
      } else {
        const errData = await response.json().catch(() => ({}));
        setServerError(errData.detail || "Server Error. Please try again.");
        setStatus("error");
      }
    } catch (err) {
      setServerError("Could not connect to the server. Please check if the backend is running.");
      setStatus("error");
    }
  };

  const inputClasses = "bg-[#0D0D0F] border border-white/5 p-4 text-white placeholder-white/30 focus:outline-none focus:border-[#E10600] transition-all duration-300 w-full hover:border-white/20";
  const labelClasses = "text-xs tracking-widest uppercase text-[#888888] mb-1 block group-focus-within:text-[#E10600] transition-colors";

  return (
    <div className="fixed inset-0 z-[100] bg-[#000000]/80 backdrop-blur-xl flex justify-center items-start overflow-y-auto py-12 px-4">
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.95 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-3xl bg-[#0a0a0c] border border-white/10 p-8 md:p-14 relative shadow-2xl shadow-black/50"
        >
          {/* Subtle Glow */}
          <div className="absolute top-0 right-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-[#E10600] to-transparent opacity-50" />

          <button
            onClick={onClose}
            className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-white/5 text-white/50 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            &times;
          </button>

          <h2 className="text-4xl md:text-5xl font-bold tracking-tighter mb-2 text-editorial text-white uppercase">
            Start Your Journey
          </h2>
          <p className="text-[#888] mb-10 text-sm md:text-base border-b border-white/5 pb-8">
            Submit your application to become part of WIREFRAME VISUALS.
          </p>

          {status === "success" ? (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="text-center py-16 flex flex-col items-center"
            >
              <div className="w-20 h-20 rounded-full border border-green-500/50 flex items-center justify-center mb-6 bg-green-500/10">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 className="text-3xl font-bold text-white mb-4 tracking-tighter">Application Received</h3>
              <p className="text-[#888] max-w-md leading-relaxed">
                Your application has been safely submitted. Our creative directors will review your portfolio and contact you if shortlisted.
              </p>
              <button
                onClick={onClose}
                className="mt-10 bg-[#E10600] text-white px-10 py-5 font-bold text-sm hover:bg-white hover:text-[#0D0D0F] transition-all duration-300 tracking-widest uppercase cursor-pointer"
              >
                Return to Studio
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="group">
                <label className={labelClasses}>Full Name *</label>
                <input required name="name" value={formData.name} onChange={handleChange} type="text" placeholder="Enter Your Name" className={inputClasses} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label className={labelClasses}>Email Address *</label>
                  <input required name="email" value={formData.email} onChange={handleChange} type="email" placeholder="Enter Your Email Address" className={inputClasses} />
                </div>
                <div className="group">
                  <label className={labelClasses}>Phone Number *</label>
                  <input required name="phone" value={formData.phone} onChange={handleChange} type="tel" placeholder="Enter Your Phone Number" className={inputClasses} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label className={labelClasses}>Location *</label>
                  <input required name="location" value={formData.location} onChange={handleChange} type="text" placeholder="Enter Your Location" className={inputClasses} />
                </div>
                <div className="group">
                  <label className={labelClasses}>Role Applying For *</label>
                  <div className="relative">
                    <select required name="role" value={formData.role} onChange={handleChange} className={`${inputClasses} appearance-none cursor-pointer`}>
                      <option value="Blender Artist">Blender Artist</option>
                      <option value="3D Modeler">3D Modeler</option>
                      <option value="Animator">Animator</option>
                      <option value="Rendering Specialist">Rendering Specialist</option>
                      <option value="3D Generalist">3D Generalist</option>
                    </select>
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none">▼</div>
                  </div>
                </div>
              </div>

              <div className="group">
                <label className={labelClasses}>Years of Experience *</label>
                <input required name="experience" value={formData.experience} onChange={handleChange} type="number" min="0" step="0.5" placeholder="Enter Years of Experience" className={inputClasses} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="group">
                  <label className={labelClasses}>Portfolio Link *</label>
                  <input required name="portfolio" value={formData.portfolio} onChange={handleChange} type="url" placeholder="Enter Portfolio Link" className={inputClasses} />
                </div>
                <div className="group">
                  <label className={labelClasses}>Showreel Link</label>
                  <input name="showreel" value={formData.showreel} onChange={handleChange} type="url" placeholder="Enter Showreel Link (Optional)" className={inputClasses} />
                </div>
              </div>

              <div className="group">
                <label className={labelClasses}>Resume Upload (PDF Only) *</label>
                <div className="relative">
                  <input required type="file" accept=".pdf" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className="bg-[#0D0D0F] border border-white/5 border-dashed p-6 text-center hover:border-white/20 transition-all duration-300">
                    <span className="text-[#E10600] font-semibold">{resume ? resume.name : "Click to select or drag and drop your PDF"}</span>
                  </div>
                </div>
              </div>

              <div className="group">
                <label className={labelClasses}>Strongest 3D Project *</label>
                <textarea required name="message" value={formData.message} onChange={handleChange} rows="4" placeholder="Enter details about your strongest 3D project..." className={`${inputClasses} resize-y min-h-[120px]`}></textarea>
              </div>

              {status === "error" && (
                <div className="bg-[#E10600]/10 border border-[#E10600]/30 text-[#E10600] px-4 py-3 rounded text-sm text-center">
                  {serverError}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="mt-6 bg-[#E10600] text-white px-8 py-5 font-bold text-sm hover:bg-white hover:text-[#0D0D0F] transition-all duration-300 w-full tracking-widest uppercase disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer relative overflow-hidden"
              >
                {status === "submitting" ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    SUBMITTING...
                  </span>
                ) : "Submit Application"}
              </button>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
