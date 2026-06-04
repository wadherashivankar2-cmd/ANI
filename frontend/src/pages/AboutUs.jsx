import React from 'react';

// Creator profiles data array - easy to maintain
const creators = [
  {
    name: "Shivankar Wadhera",
    role: "Lead Systems Architect",
    github: "https://github.com/wadherashivankar2-cmd",
    linkedin: "https://www.linkedin.com/in/shivankar-wadhera/", // standard profile URL format
    bio: "Architects scalable real-time systems, builds robust auth mechanisms, and engineers backend API pipelines with military-grade precision.",
    skills: ["Distributed Systems", "Database Optimization", "GraphQL & REST APIs", "OAuth Pipeline"],
    accentClass: "from-cyan-400 to-blue-500",
    borderHoverClass: "hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]",
    glowClass: "bg-cyan-500/10",
    avatarSvg: (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cyan-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
          <radialGradient id="cyan-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#cyan-glow)" />
        <rect x="30" y="30" width="40" height="40" rx="8" fill="url(#cyan-grad)" transform="rotate(45 50 50)" />
        <rect x="35" y="35" width="30" height="30" rx="6" stroke="#060814" strokeWidth="3" transform="rotate(45 50 50)" />
        <circle cx="50" cy="50" r="6" fill="#fff" className="animate-pulse" />
      </svg>
    )
  },
  {
    name: "Dhruv_G_123",
    role: "Lead Interface Designer",
    github: "https://github.com/dhruv9b",
    linkedin: "https://www.linkedin.com/in/dhruv-g/", // standard profile URL format
    bio: "Crafts state-of-the-art interactive systems, defines motion guidelines, and refines responsive glassmorphic interfaces.",
    skills: ["UI/UX Engineering", "Tailwind Systems", "Micro-interactions", "Design Frameworks"],
    accentClass: "from-emerald-400 to-cyan-400",
    borderHoverClass: "hover:border-emerald-500/40 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]",
    glowClass: "bg-emerald-500/10",
    avatarSvg: (
      <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="emerald-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
          <radialGradient id="emerald-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#34d399" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="45" fill="url(#emerald-glow)" />
        <circle cx="50" cy="50" r="22" fill="url(#emerald-grad)" />
        <circle cx="50" cy="50" r="26" stroke="#060814" strokeWidth="3" />
        <path d="M50 32 L65 58 L35 58 Z" fill="#fff" opacity="0.8" transform="rotate(180 50 49)" />
      </svg>
    )
  }
];

export default function AboutUs() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-12 md:py-20 animate-fade-in relative z-10">

      {/* Background glow effects specific to this page */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] md:w-[600px] h-[350px] md:h-[600px] bg-gradient-to-tr from-emerald-500/5 to-cyan-500/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* ─── BOLD GRADIENT HEADER ─── */}
      <header className="text-center max-w-3xl mx-auto mb-16 md:mb-24">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/5 text-emerald-400 text-xs font-semibold tracking-wider uppercase mb-6 animate-pulse">
          <span>🛡️</span> The Otaku Guild Core
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
          Tracking Anime. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500">
            Elevating the Experience.
          </span>
        </h1>
        <p className="text-gray-400 text-base md:text-lg leading-relaxed font-light">
          Anidost was forged to bridge the gap between hard data and visual satisfaction.
          By combining deep analytics, intelligent recommendations, and sleek glassmorphic interfaces,
          we give otaku around the world a workspace worthy of their passion.
        </p>
      </header>

      {/* ─── SLEEK BENTO-STYLE CREATOR GRID ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
        {creators.map((creator, idx) => (
          <div
            key={idx}
            className={`group relative rounded-3xl bg-[#0b0f19]/60 backdrop-blur-xl border border-white/[0.06] p-8 flex flex-col justify-between transition-all duration-500 ${creator.borderHoverClass}`}
          >
            {/* Subtle glow sphere behind the avatar on hover */}
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none -z-10 ${creator.glowClass}`} />

            <div>
              {/* Creator Intro Section */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-8">
                {/* SVG Avatar Container */}
                <div className="w-20 h-20 rounded-2xl bg-white/[0.02] border border-white/[0.06] p-2 flex-shrink-0 group-hover:scale-105 transition-transform duration-500">
                  {creator.avatarSvg}
                </div>

                <div>
                  <h3 className="text-2xl font-bold text-white group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-cyan-200 transition-all duration-300">
                    {creator.name}
                  </h3>
                  <p className={`text-sm font-semibold bg-gradient-to-r ${creator.accentClass} bg-clip-text text-transparent mt-1`}>
                    {creator.role}
                  </p>
                </div>
              </div>

              {/* Bio & Skills Bento Elements */}
              <div className="space-y-6 mb-8">
                <div>
                  <h4 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-2">Primary Directive</h4>
                  <p className="text-gray-400 text-sm leading-relaxed font-light">
                    {creator.bio}
                  </p>
                </div>

                <div>
                  <h4 className="text-xs uppercase tracking-widest text-gray-500 font-bold mb-3">System Specializations</h4>
                  <div className="flex flex-wrap gap-2">
                    {creator.skills.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="px-3 py-1 text-xs rounded-lg bg-white/[0.03] border border-white/[0.05] text-gray-300 group-hover:border-cyan-500/20 group-hover:bg-cyan-500/[0.02] transition-colors duration-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ─── INTERACTIVE "COOL BOX" STRUCTURE WITH GLASSMORPHIC HOVER ─── */}
            <div className="mt-auto pt-6 border-t border-white/[0.04]">
              <div className="w-full flex items-center justify-between px-4 py-3 rounded-2xl bg-white/[0.02] border border-white/[0.05] group-hover:bg-white/[0.04] group-hover:border-white/[0.1] shadow-inner transition-all duration-300">
                <span className="text-xs font-semibold text-gray-500 group-hover:text-gray-300 transition-colors">
                  CONNECT WITH DEVELOPER
                </span>

                <div className="flex items-center gap-3">
                  {/* GitHub Link */}
                  <a
                    href={creator.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-cyan-400 hover:bg-cyan-400/10 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)] text-gray-400 hover:text-cyan-400 flex items-center justify-center transition-all duration-300"
                    aria-label="GitHub Profile"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
                    </svg>
                  </a>

                  {/* LinkedIn Link */}
                  <a
                    href={creator.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-emerald-400 hover:bg-emerald-400/10 hover:shadow-[0_0_15px_rgba(52,211,153,0.3)] text-gray-400 hover:text-emerald-400 flex items-center justify-center transition-all duration-300"
                    aria-label="LinkedIn Profile"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
