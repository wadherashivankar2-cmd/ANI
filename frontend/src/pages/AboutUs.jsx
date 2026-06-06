import React from 'react';

export default function AboutUs() {
  return (
    <div className="w-full min-h-[calc(100vh-120px)] bg-[#040612] text-gray-100 flex flex-col justify-center items-center py-16 px-4 md:px-8 relative overflow-hidden rounded-3xl border border-white/[0.04]">
      {/* Background Grid and Glows */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.015)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      <div className="absolute top-1/6 left-1/4 -translate-x-1/2 w-[350px] h-[350px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/6 right-1/4 translate-x-1/2 w-[350px] h-[350px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Main Command Center Container */}
      <div className="w-full max-w-4xl relative z-10 space-y-8 animate-fade-in">
        
        {/* Top Command HUD Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/[0.08] pb-6 mb-4">
          <div>
            <h1 className="text-4xl font-black tracking-wider bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-500 bg-clip-text text-transparent uppercase">
              ANIDOST SYSTEM PROFILE
            </h1>
            <p className="text-xs text-gray-500 font-mono tracking-widest mt-1">SECURE TERMINAL // INFORMATION DISCLOSURE</p>
          </div>
          <div className="flex items-center gap-4 mt-4 md:mt-0 bg-[#0b0f19]/40 border border-white/[0.06] rounded-xl px-4 py-2 text-[10px] font-mono text-gray-400">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 absolute" />
              STATUS: NOMINAL
            </span>
            <span className="text-gray-600">|</span>
            <span>NODE: v2.4.0-PROD</span>
          </div>
        </div>

        {/* SECTION 1: OPERATIONAL OVERVIEW */}
        <div className="border border-white/[0.08] bg-[#0b0f19]/35 backdrop-blur-2xl rounded-2xl p-8 relative overflow-hidden shadow-2xl">
          {/* Accent corners */}
          <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-emerald-500/50" />
          <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-500/50" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-emerald-500/50" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-500/50" />

          {/* Title block */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-emerald-400 font-mono text-sm">[01]</span>
            <h2 className="text-lg font-bold tracking-widest text-gray-200 uppercase font-mono">
              OUR OPERATIONAL MANDATE
            </h2>
          </div>

          {/* Grid points */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 border-l-2 border-emerald-500/30 pl-4 py-1 hover:border-emerald-400 transition-colors">
              <h3 className="font-mono text-sm font-bold text-gray-300 uppercase tracking-wide">
                Deep Preference Profiling
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                We map subtle user behaviors and interaction metadata to construct high-dimensional taste profiles.
              </p>
            </div>
            
            <div className="space-y-2 border-l-2 border-cyan-500/30 pl-4 py-1 hover:border-cyan-400 transition-colors">
              <h3 className="font-mono text-sm font-bold text-gray-300 uppercase tracking-wide">
                ML-Driven Recommender Systems
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                A sophisticated, dynamic neural network that predicts and surfaces relevant discoveries using real-time ML inference.
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-cyan-500/30 pl-4 py-1 hover:border-cyan-400 transition-colors">
              <h3 className="font-mono text-sm font-bold text-gray-300 uppercase tracking-wide">
                Data Integrity & Privacy
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                Secure, transparent architecture engineered to protect user preference data with zero compromise on personalization accuracy.
              </p>
            </div>

            <div className="space-y-2 border-l-2 border-emerald-500/30 pl-4 py-1 hover:border-emerald-400 transition-colors">
              <h3 className="font-mono text-sm font-bold text-gray-300 uppercase tracking-wide">
                Performance Engineering
              </h3>
              <p className="text-xs text-gray-400 leading-relaxed font-light">
                Distributed data pipelines and an optimized serving layer designed for sub-second recommendation delivery across 15k+ titles.
              </p>
            </div>
          </div>
        </div>

        {/* SECTION 2: SYSTEM OPERATORS & FOUNDERS */}
        <div className="border border-white/[0.08] bg-[#0b0f19]/35 backdrop-blur-2xl rounded-2xl p-8 relative overflow-hidden shadow-2xl">
          {/* Accent corners */}
          <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-cyan-500/50" />
          <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-emerald-500/50" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-cyan-500/50" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-emerald-500/50" />

          {/* Title block */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-cyan-400 font-mono text-sm">[02]</span>
            <h2 className="text-lg font-bold tracking-widest text-gray-200 uppercase font-mono">
              SYSTEM OPERATORS & FOUNDERS
            </h2>
          </div>

          {/* Operators Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Operator 1: Shivankar */}
            <div className="bg-[#0b0f19]/50 border border-white/[0.06] rounded-xl p-5 relative group hover:border-emerald-500/35 transition-all duration-300">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-100 tracking-wide">Shivankar Wadhera</h3>
                </div>
                <div className="flex gap-2">
                  <a
                    href="https://github.com/wadherashivankar2-cmd"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/[0.08] hover:border-emerald-500/30 hover:bg-emerald-500/10 text-gray-400 hover:text-emerald-400 flex items-center justify-center transition-all duration-300 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                    aria-label="Shivankar Wadhera GitHub"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/shivankar-wadhera-564480321?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/[0.08] hover:border-emerald-500/30 hover:bg-emerald-500/10 text-gray-400 hover:text-emerald-400 flex items-center justify-center transition-all duration-300 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                    aria-label="Shivankar Wadhera LinkedIn"
                  >
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* Operator 2: Dhruv */}
            <div className="bg-[#0b0f19]/50 border border-white/[0.06] rounded-xl p-5 relative group hover:border-cyan-500/35 transition-all duration-300">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-gray-100 tracking-wide">Dhruv Gupta</h3>
                </div>
                <div className="flex gap-2">
                  <a
                    href="https://github.com/dhruv9b"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/[0.08] hover:border-cyan-500/30 hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-400 flex items-center justify-center transition-all duration-300 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                    aria-label="Dhruv Gupta GitHub"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482C19.138 20.193 22 16.44 22 12.017 22 6.484 17.522 2 12 2z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.linkedin.com/in/dhruv-gupta-233442389?utm_source=share_via&utm_content=profile&utm_medium=member_android"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-white/[0.03] border border-white/[0.08] hover:border-cyan-500/30 hover:bg-cyan-500/10 text-gray-400 hover:text-cyan-400 flex items-center justify-center transition-all duration-300 hover:shadow-[0_0_15px_rgba(34,211,238,0.3)]"
                    aria-label="Dhruv Gupta LinkedIn"
                  >
                    <svg className="w-4.5 h-4.5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* SECTION 3: TECHNOLOGY STACK SHOWCASE */}
        <div className="border border-white/[0.08] bg-[#0b0f19]/35 backdrop-blur-2xl rounded-2xl p-8 relative overflow-hidden shadow-2xl">
          {/* Accent corners */}
          <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-emerald-500/50" />
          <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-cyan-500/50" />
          <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-emerald-500/50" />
          <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-cyan-500/50" />

          {/* Title block */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-emerald-400 font-mono text-sm">[03]</span>
            <h2 className="text-lg font-bold tracking-widest text-gray-200 uppercase font-mono">
              TECHNOLOGY STACK SHOWCASE
            </h2>
          </div>

          {/* Tech list items */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
            
            <div className="bg-[#0b0f19]/45 border border-white/[0.04] rounded-xl p-4 text-center hover:border-emerald-500/20 hover:bg-emerald-500/5 transition-all">
              <span className="text-xs font-mono font-bold text-gray-300 block">PYTHON</span>
              <span className="text-[10px] text-emerald-400 font-mono mt-1 block">CORE LOGIC</span>
            </div>

            <div className="bg-[#0b0f19]/45 border border-white/[0.04] rounded-xl p-4 text-center hover:border-cyan-500/20 hover:bg-cyan-500/5 transition-all">
              <span className="text-xs font-mono font-bold text-gray-300 block">FASTAPI</span>
              <span className="text-[10px] text-cyan-400 font-mono mt-1 block">BACKEND API</span>
            </div>

            <div className="bg-[#0b0f19]/45 border border-white/[0.04] rounded-xl p-4 text-center hover:border-emerald-500/20 hover:bg-emerald-500/5 transition-all">
              <span className="text-xs font-mono font-bold text-gray-300 block">REACT</span>
              <span className="text-[10px] text-emerald-400 font-mono mt-1 block">FRONTEND</span>
            </div>

            <div className="bg-[#0b0f19]/45 border border-white/[0.04] rounded-xl p-4 text-center hover:border-cyan-500/20 hover:bg-cyan-500/5 transition-all">
              <span className="text-xs font-mono font-bold text-gray-300 block">PYTORCH / ML</span>
              <span className="text-[10px] text-cyan-400 font-mono mt-1 block">RECOM MODELS</span>
            </div>

            <div className="bg-[#0b0f19]/45 border border-white/[0.04] rounded-xl p-4 text-center hover:border-emerald-500/20 hover:bg-emerald-500/5 transition-all">
              <span className="text-xs font-mono font-bold text-gray-300 block">POSTGRESQL</span>
              <span className="text-[10px] text-emerald-400 font-mono mt-1 block">DATA STORE</span>
            </div>

            <div className="bg-[#0b0f19]/45 border border-white/[0.04] rounded-xl p-4 text-center hover:border-cyan-500/20 hover:bg-cyan-500/5 transition-all">
              <span className="text-xs font-mono font-bold text-gray-300 block">TAILWIND CSS</span>
              <span className="text-[10px] text-cyan-400 font-mono mt-1 block">STYLING</span>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
