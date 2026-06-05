import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Cpu, TrendingUp, Sparkles } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen bg-background text-zinc-100 flex flex-col justify-between overflow-hidden">
      {/* Decorative Blur BG Nodes */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-accent-cyan/5 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-accent-violet/5 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Header bar */}
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-zinc-900/60 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2">
          <span className="font-outfit font-extrabold text-2xl tracking-tight bg-gradient-to-r from-accent-cyan to-accent-violet bg-clip-text text-transparent">
            TrustIQ
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/login')} 
            className="text-zinc-400 hover:text-zinc-100 text-sm font-medium transition-all"
          >
            Login
          </button>
          <button 
            onClick={() => navigate('/login')} 
            className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-accent-cyan to-accent-teal hover:shadow-glow-cyan text-background rounded-lg transition-all"
          >
            Launch Console
          </button>
        </div>
      </header>

      {/* Hero Content */}
      <main className="max-w-7xl mx-auto w-full px-6 py-20 flex flex-col lg:flex-row items-center gap-16 z-10">
        <div className="flex-1 space-y-8 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-cyan/10 border border-accent-cyan/20 text-xs font-bold text-accent-cyan uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            Empowering MSME alternate credit ledgers
          </div>
          <h1 className="font-outfit font-extrabold text-5xl md:text-6xl tracking-tight leading-[1.1] text-zinc-50">
            AI-Powered <br />
            <span className="bg-gradient-to-r from-accent-cyan via-accent-teal to-accent-violet bg-clip-text text-transparent">
              Trust Score & Alternate Credit Ledger
            </span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-xl font-light leading-relaxed">
            Generate an institutional-grade Trust Score using invoice consistency, GST compliance, supplier patterns, and cash flow velocity. Unlock instant credit without collaterals.
          </p>

          <div className="flex gap-4">
            <button 
              onClick={() => navigate('/login')} 
              className="px-6 py-3 font-semibold bg-gradient-to-r from-accent-cyan to-accent-teal hover:shadow-glow-cyan text-background rounded-lg transition-all transform hover:-translate-y-0.5"
            >
              Get Started Free
            </button>
            <a 
              href="#features" 
              className="px-6 py-3 font-semibold border border-zinc-700 hover:bg-zinc-900 rounded-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Visual Mockup Card */}
        <div className="flex-1 w-full max-w-md glass-card rounded-2xl p-8 shadow-glow-cyan/10 border-zinc-800">
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <span className="font-outfit font-bold text-zinc-300">Vortex Manufacturing</span>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">GST ACTIVE</span>
          </div>

          {/* Simulated Score Gauge */}
          <div className="flex flex-col items-center py-6 border-y border-zinc-800/60 mb-6">
            <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider mb-2">Calculated Trust Score</span>
            <div className="relative flex items-center justify-center w-40 h-40">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="#18181b" strokeWidth="6" fill="transparent" />
                <circle cx="50" cy="50" r="40" stroke="#06b6d4" strokeWidth="6" fill="transparent" strokeDasharray="251.2" strokeDashoffset="54.2" strokeLinecap="round" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="font-outfit font-extrabold text-4xl text-zinc-100">782</span>
                <span className="text-[10px] text-accent-cyan font-bold tracking-widest mt-0.5">LOW RISK</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">GST Compliance</span>
              <span className="text-zinc-300 font-medium">98.5% (On-Time)</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Invoice Collection Velocity</span>
              <span className="text-zinc-300 font-medium">12 Days Average</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-zinc-500">Fraud Flag Cycle</span>
              <span className="text-emerald-400 font-bold">0 Alerts</span>
            </div>
          </div>
        </div>
      </main>

      {/* Feature Section */}
      <section id="features" className="max-w-7xl mx-auto w-full px-6 py-20 border-t border-zinc-900 z-10">
        <div className="text-center max-w-xl mx-auto mb-16 space-y-4">
          <h2 className="font-outfit font-bold text-3xl text-zinc-100">Startup-Grade Credit Infrastructure</h2>
          <p className="text-zinc-500 font-light">Built for founders, automated for banks, validated by machine learning.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="glass-card rounded-xl p-6 border-zinc-800">
            <div className="bg-accent-cyan/10 p-3 rounded-lg border border-accent-cyan/25 w-fit mb-6">
              <Cpu className="h-6 w-6 text-accent-cyan" />
            </div>
            <h3 className="font-outfit font-semibold text-lg text-zinc-100 mb-2">Dynamic Alternate Ledger</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Consolidates complex GST records and bank invoices into an actionable alternate score ledger.
            </p>
          </div>

          {/* Card 2 */}
          <div className="glass-card rounded-xl p-6 border-zinc-800">
            <div className="bg-accent-teal/10 p-3 rounded-lg border border-accent-teal/25 w-fit mb-6">
              <ShieldCheck className="h-6 w-6 text-accent-teal" />
            </div>
            <h3 className="font-outfit font-semibold text-lg text-zinc-100 mb-2">Explainable AI Recs</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Transparent SHAP factor mappings. Understand exactly how transaction adjustments increase your lending eligibility.
            </p>
          </div>

          {/* Card 3 */}
          <div className="glass-card rounded-xl p-6 border-zinc-800">
            <div className="bg-accent-violet/10 p-3 rounded-lg border border-accent-violet/25 w-fit mb-6">
              <TrendingUp className="h-6 w-6 text-accent-violet" />
            </div>
            <h3 className="font-outfit font-semibold text-lg text-zinc-100 mb-2">Circular Fraud Guard</h3>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Automated cycle loop scans isolate duplication, cyclical transaction spikes, and fake invoicing immediately.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto w-full px-6 py-8 border-t border-zinc-900/60 text-center text-xs text-zinc-600 z-10">
        &copy; 2026 TrustIQ Technologies Private Limited. All rights reserved.
      </footer>
    </div>
  );
};

export default LandingPage;
