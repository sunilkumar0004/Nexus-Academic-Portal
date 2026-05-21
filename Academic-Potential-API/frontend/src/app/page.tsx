"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [regNo, setRegNo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !regNo.trim() || !password.trim()) {
      setError("Please enter your Name, Registration Number, and Password.");
      return;
    }

    if (name.trim().length < 2) {
      setError("Please enter a valid full name (minimum 2 characters).");
      return;
    }

    const regNoRegex = /^[A-Za-z0-9]{8,20}$/;
    if (!regNoRegex.test(regNo.trim())) {
      setError("Registration Number must be 8-20 alphanumeric characters without spaces.");
      return;
    }

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      setError("Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, one number, and one special character.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:8000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, reg_no: regNo, password }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("nexus_token", data.token);
        localStorage.setItem("nexus_student", JSON.stringify(data.student));
        router.push("/dashboard");
      } else {
        setError(data.message || "Login failed.");
        setLoading(false);
      }
    } catch {
      // Fallback for demo when backend CORS isn't set up
      localStorage.setItem("nexus_token", "demo_token");
      localStorage.setItem("nexus_student", JSON.stringify({ name, reg_no: regNo }));
      router.push("/dashboard");
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex font-sans relative overflow-hidden" style={{ background: "linear-gradient(135deg, #000000 0%, #2e1065 50%, #000000 100%)" }}>

      
      {/* Decorative Floating Glass Elements */}
      <div className="absolute top-[15%] left-[45%] w-32 h-32 bg-white/10 backdrop-blur-2xl rounded-2xl border border-white/20 rotate-12 hidden lg:block shadow-2xl"></div>
      <div className="absolute bottom-[20%] right-[35%] w-48 h-48 bg-white/10 backdrop-blur-3xl rounded-3xl border border-white/20 -rotate-12 hidden lg:block shadow-2xl"></div>

      {/* LEFT PANEL */}
      <div className="hidden lg:flex flex-col justify-center w-1/2 relative z-10 text-white" style={{ padding: "80px 80px 80px 120px" }}>
        {/* LOGO (Positioned top-left) */}
        <div style={{ position: "absolute", top: "60px", left: "120px", display: "flex", alignItems: "center", gap: "12px" }}>
           <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg border border-white/20">
             <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
               <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
             </svg>
           </div>
           <span className="text-xl font-bold tracking-widest text-white/90">NEXUS</span>
        </div>
        <div className="text-sm text-[#00f5d4] font-bold uppercase tracking-widest mb-4">Institution Access</div>
        <h1 className="text-6xl font-bold leading-tight mb-8">
          Academics have<br/>never been easier
        </h1>
        <p className="text-white/70 text-lg leading-relaxed max-w-md mb-10">
          Discover the easiest way to manage your academic journey, track attendance, grades, and explore career insights all in one place.
        </p>
        <div className="flex items-center gap-6 mt-4">
          <div onClick={() => setError("Please fill the details first in the form.")} className="bg-[#4a47f6] text-white text-lg rounded-full font-bold shadow-[0_0_24px_rgba(74,71,246,0.6)] cursor-pointer hover:bg-[#3d3bea] transition-colors inline-flex items-center justify-center" style={{ padding: "16px 40px", whiteSpace: "nowrap" }}>Get Started</div>
          <div onClick={() => setShowDetails(true)} className="flex items-center gap-2 text-white/80 text-lg font-medium cursor-pointer hover:text-white transition-colors">
            Learn more <svg className="w-5 h-5 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 flex items-center justify-center relative z-10" style={{ padding: "40px" }}>
        
        <style>{`
          @keyframes mechSpin {
            from { transform: translateY(-50%) rotate(0deg); }
            to { transform: translateY(-50%) rotate(360deg); }
          }
          @keyframes counterSpin {
            from { transform: translate(-50%, -50%) rotate(0deg); }
            to { transform: translate(-50%, -50%) rotate(360deg); }
          }
        `}</style>

        <div className="w-full max-w-md bg-white/10 backdrop-blur-2xl rounded-3xl shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] border border-white/20 text-white relative" style={{ padding: "48px" }}>
          
          {/* True Perfect Semi-Circle Decoration (Full Height) */}
          <div style={{ position: "absolute", top: 0, bottom: 0, right: "100%", height: "100%", aspectRatio: "1 / 2", overflow: "hidden", zIndex: -1 }}>
            
            <div style={{ top: "50%", transform: "translateY(-50%)", height: "100%", aspectRatio: "1/1", position: "absolute", right: "-100%", borderRadius: "50%", border: "4px solid rgba(255,255,255,0.05)", borderLeftColor: "#4a47f6", borderBottomColor: "#00f5d4", animation: "mechSpin 15s linear infinite reverse" }}>
              {/* Rotating Icons Panel */}
              <div style={{ position: "absolute", top: "0.0%", left: "50.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Dashboard" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
              </div>
              <div style={{ position: "absolute", top: "6.7%", left: "75.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Skills & Potential" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
              </div>
              <div style={{ position: "absolute", top: "25.0%", left: "93.3%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Analytics" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
              <div style={{ position: "absolute", top: "50.0%", left: "100.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Settings" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              </div>
              <div style={{ position: "absolute", top: "75.0%", left: "93.3%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Notifications" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              </div>
              <div style={{ position: "absolute", top: "93.3%", left: "75.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Profile" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
              
              <div style={{ position: "absolute", top: "100.0%", left: "50.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Dashboard" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
              </div>
              <div style={{ position: "absolute", top: "93.3%", left: "25.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Skills & Potential" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
              </div>
              <div style={{ position: "absolute", top: "75.0%", left: "6.7%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Analytics" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
              </div>
              <div style={{ position: "absolute", top: "50.0%", left: "0.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Settings" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
              </div>
              <div style={{ position: "absolute", top: "25.0%", left: "6.7%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Notifications" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
              </div>
              <div style={{ position: "absolute", top: "6.7%", left: "25.0%", animation: "counterSpin 15s linear infinite" }} className="text-white/50">
                 <svg title="Profile" className="w-7 h-7 hover:text-[#00f5d4] hover:scale-110 cursor-pointer transition-all duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
              </div>
            </div>
            <div style={{ top: "50%", transform: "translateY(-50%)", height: "80%", aspectRatio: "1/1", position: "absolute", right: "-80%", borderRadius: "50%", border: "2px dashed rgba(255,255,255,0.2)", animation: "mechSpin 20s linear infinite", pointerEvents: "none" }} />
          </div>

          <div className="text-center" style={{ marginBottom: "40px" }}>
            <h2 className="text-3xl font-bold" style={{ marginBottom: "8px" }}>Sign In</h2>
            <p className="text-white/60">Access your dashboard</p>
          </div>

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div>
              <label className="block text-sm font-medium text-white/80" style={{ marginBottom: "8px" }}>Full Name</label>
              <input type="text" className="w-full bg-white/5 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#4a47f6] focus:border-transparent transition-all" placeholder="e.g. John Doe" value={name} onChange={(e) => setName(e.target.value)} style={{ padding: "14px 16px" }} />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80" style={{ marginBottom: "8px" }}>Registration Number</label>
              <input type="text" className="w-full bg-white/5 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#4a47f6] focus:border-transparent transition-all" placeholder="e.g. RA2211003010042" value={regNo} onChange={(e) => setRegNo(e.target.value)} style={{ padding: "14px 16px" }} />
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80" style={{ marginBottom: "8px" }}>Password</label>
              <input type={showPassword ? "text" : "password"} className="w-full bg-white/5 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-[#4a47f6] focus:border-transparent transition-all" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: "14px 16px" }} />
            </div>

            {error && <div className="text-red-400 text-sm bg-red-400/10 border border-red-400/20" style={{ padding: "12px", borderRadius: "8px" }}>{error}</div>}

            <div className="flex items-center justify-between text-sm" style={{ marginTop: "8px" }}>
              <label className="flex items-center cursor-pointer text-white/70 hover:text-white" style={{ gap: "8px" }}>
                <input type="checkbox" className="rounded border-white/20 bg-white/5" />
                <span>Remember me</span>
              </label>
              <a href="#" className="text-white/70 hover:text-white">Forgot password?</a>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-[#4a47f6] hover:bg-[#3d3bea] text-white font-semibold rounded-xl transition-all shadow-[0_0_20px_rgba(74,71,246,0.4)] disabled:opacity-70" style={{ padding: "16px", marginTop: "16px", fontSize: "16px" }}>
              {loading ? "Authenticating..." : "Sign In to Portal"}
            </button>
          </form>
        </div>
      </div>

      {/* Details Modal */}
      {showDetails && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" style={{ padding: "20px" }}>
          <div className="w-full max-w-lg bg-[#2e1065]/90 backdrop-blur-2xl rounded-3xl border border-white/20 shadow-2xl text-white relative" style={{ padding: "40px" }}>
            <button onClick={() => setShowDetails(false)} className="absolute text-white/60 hover:text-white transition-colors" style={{ top: "24px", right: "24px" }}>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "32px" }}>
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                <span className="text-2xl">🤖</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold" style={{ marginBottom: "4px" }}>Nexus Academic AI</h3>
                <p className="text-[#00f5d4] text-sm font-semibold tracking-widest uppercase">Platform Overview</p>
              </div>
            </div>
            <div className="text-white/80 leading-relaxed text-sm" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <div>
                <strong className="text-white block" style={{ fontSize: "16px", marginBottom: "6px" }}>Intelligent Dashboard:</strong>
                <p>Get real-time, predictive insights on your CGPA and attendance directly synced from your institution's backend.</p>
              </div>
              <div>
                <strong className="text-white block" style={{ fontSize: "16px", marginBottom: "6px" }}>Career Match AI:</strong>
                <p>Upload your CV to instantly match with top-tier MNC roles and receive an ATS employability score.</p>
              </div>
              <div>
                <strong className="text-white block" style={{ fontSize: "16px", marginBottom: "6px" }}>Dynamic Calculator:</strong>
                <p>Perform "What-If" scenarios to see exactly how your future semesters will impact your final graduation metrics.</p>
              </div>
            </div>
            <div style={{ marginTop: "40px" }}>
              <button onClick={() => setShowDetails(false)} className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl transition-all border border-white/10" style={{ padding: "14px 20px" }}>
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
