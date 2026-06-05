import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Sliders, Sparkles, TrendingUp, HelpCircle } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

const CreditSimulator = () => {
  const [revenueGrowth, setRevenueGrowth] = useState(0);
  const [paymentSpeedup, setPaymentSpeedup] = useState(0);
  const [supplierDiscipline, setSupplierDiscipline] = useState(0);
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(false);

  const triggerSimulation = async () => {
    setLoading(true);
    try {
      const res = await axios.post('/api/v1/msme/simulate', {
        revenueGrowth,
        paymentSpeedImprovement: paymentSpeedup,
        supplierDiscipline
      });
      if (res.data.success) {
        setSimulation(res.data.data);
      }
    } catch (err) {
      console.error('Failed to calculate simulated score shift:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Run simulation query when sliders settle
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      triggerSimulation();
    }, 500); // Debounce API calls for fluid dragging experience
    
    return () => clearTimeout(delayDebounce);
  }, [revenueGrowth, paymentSpeedup, supplierDiscipline]);

  const barData = simulation ? [
    { name: 'Current', Score: simulation.currentScore, fill: '#6366f1' },
    { name: 'Simulated', Score: simulation.predictedScore, fill: '#06b6d4' }
  ] : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-outfit font-extrabold text-3xl text-zinc-100 flex items-center gap-2.5">
          <Sliders className="h-7 w-7 text-accent-cyan" />
          Alternate Credit Simulator
        </h1>
        <p className="text-zinc-500 text-sm mt-1 font-light">
          Test financial scenarios inline. Simulate ledger modifications to see expected loan eligibility adjustments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sliders Console */}
        <div className="glass-card rounded-2xl p-6 border-zinc-800 space-y-6 lg:col-span-1">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-2">Simulation Controls</h3>

          {/* Slider 1 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400 font-medium">Revenue Stability Growth</span>
              <span className="text-accent-cyan font-bold">+{revenueGrowth}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50" 
              value={revenueGrowth} 
              onChange={(e) => setRevenueGrowth(parseInt(e.target.value))}
              className="w-full accent-accent-cyan cursor-ew-resize bg-zinc-800 h-1.5 rounded-lg appearance-none"
            />
            <span className="text-[10px] text-zinc-500 block">Increases stability coefficient metrics.</span>
          </div>

          {/* Slider 2 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400 font-medium">Customer Payment speedup</span>
              <span className="text-accent-cyan font-bold">+{paymentSpeedup}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50" 
              value={paymentSpeedup} 
              onChange={(e) => setPaymentSpeedup(parseInt(e.target.value))}
              className="w-full accent-accent-cyan cursor-ew-resize bg-zinc-800 h-1.5 rounded-lg appearance-none"
            />
            <span className="text-[10px] text-zinc-500 block">Reduces average client collection delay intervals.</span>
          </div>

          {/* Slider 3 */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-zinc-400 font-medium">Supplier settlement speedup</span>
              <span className="text-accent-cyan font-bold">+{supplierDiscipline}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="50" 
              value={supplierDiscipline} 
              onChange={(e) => setSupplierDiscipline(parseInt(e.target.value))}
              className="w-full accent-accent-cyan cursor-ew-resize bg-zinc-800 h-1.5 rounded-lg appearance-none"
            />
            <span className="text-[10px] text-zinc-500 block">Accelerates critical vendor invoice clearances.</span>
          </div>
        </div>

        {/* Scoring Shift Visual Panel */}
        <div className="glass-card rounded-2xl p-6 border-zinc-800 lg:col-span-2 flex flex-col justify-between">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">Estimated Score Shift</h3>
              <p className="text-xs text-zinc-500 font-light mt-0.5">Calculated difference in MSME rating.</p>
            </div>
            {simulation && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-cyan/15 border border-accent-cyan/20 text-xs font-bold text-accent-cyan">
                <Sparkles className="h-3.5 w-3.5" />
                Shift: +{simulation.difference} Points
              </span>
            )}
          </div>

          {/* Visual Bar Comparison Chart */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            
            {/* Chart */}
            <div className="md:col-span-2 h-[200px] w-full">
              {barData.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} layout="vertical" barSize={32}>
                    <XAxis type="number" domain={[0, 1000]} stroke="#71717a" fontSize={10} />
                    <YAxis type="category" dataKey="name" stroke="#71717a" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }} />
                    <Bar dataKey="Score" radius={[0, 4, 4, 0]}>
                      {barData.map((entry, index) => (
                        <rect key={index} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Score Indicators Text */}
            <div className="space-y-4 md:col-span-1 text-center md:text-left">
              <div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">current score</span>
                <span className="text-3xl font-extrabold text-zinc-400">{simulation?.currentScore}</span>
              </div>
              <div className="border-t border-zinc-800/60 pt-3">
                <span className="text-[10px] text-accent-cyan font-bold uppercase tracking-wider block">predicted score</span>
                <span className="text-4xl font-extrabold text-accent-cyan">{simulation?.predictedScore}</span>
              </div>
            </div>
          </div>

          {/* Credit Loan impact report box */}
          {simulation && (
            <div className="mt-6 p-4 bg-accent-cyan/5 border border-accent-cyan/15 rounded-xl flex items-start gap-3">
              <TrendingUp className="h-5 w-5 text-accent-cyan flex-shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold text-accent-cyan uppercase tracking-wider">Estimated Loan Impact</span>
                <p className="text-sm text-zinc-300 font-light mt-1">{simulation.expectedLoanImpact}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreditSimulator;
