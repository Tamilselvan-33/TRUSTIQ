import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ShieldAlert, 
  ArrowLeft, 
  ExternalLink,
  DollarSign
} from 'lucide-react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const BankDashboard = () => {
  const [pipeline, setPipeline] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppId, setSelectedAppId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchPipeline = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/v1/loans/bank/applications');
      if (res.data.success) {
        setPipeline(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load bank pipeline:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPipeline();
  }, []);

  const handleSelectApp = async (appId) => {
    setSelectedAppId(appId);
    setDetailLoading(true);
    try {
      const res = await axios.get(`/api/v1/loans/bank/application/${appId}`);
      if (res.data.success) {
        setDetail(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load application detail:', err.message);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDecision = async (status) => {
    if (!detail) return;
    try {
      const res = await axios.patch(`/api/v1/loans/bank/loans/${detail.application._id}/status`, { status });
      if (res.data.success) {
        // Refresh detail view and main pipeline list
        fetchPipeline();
        setSelectedAppId(null);
        setDetail(null);
      }
    } catch (err) {
      alert('Decision action failed: ' + err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-zinc-400">
        Loading loan pipeline queue...
      </div>
    );
  }

  // Auditing Detail Dossier View
  if (selectedAppId && detail) {
    if (detailLoading) {
      return (
        <div className="flex items-center justify-center min-h-[60vh] text-zinc-400">
          Fetching applicant credit dossier...
        </div>
      );
    }

    const { application, financialProfile } = detail;
    const score = financialProfile.currentTrustScore;

    const radarData = [
      { subject: 'GST Compliance', value: financialProfile.scoreBreakdown.gstCompliance, fullMark: 250 },
      { subject: 'Invoice Consistency', value: financialProfile.scoreBreakdown.invoiceConsistency, fullMark: 200 },
      { subject: 'Transaction Behavior', value: financialProfile.scoreBreakdown.transactionBehavior, fullMark: 200 },
      { subject: 'Payment Discipline', value: financialProfile.scoreBreakdown.paymentDiscipline, fullMark: 250 }
    ];

    return (
      <div className="space-y-8">
        {/* Detail Header back trigger */}
        <button 
          onClick={() => { setSelectedAppId(null); setDetail(null); }}
          className="flex items-center gap-2 text-zinc-400 hover:text-zinc-200 text-sm font-medium transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Pipeline Queue
        </button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="font-outfit font-extrabold text-3xl text-zinc-100">{application.msmeId.businessName}</h1>
            <p className="text-zinc-500 text-sm mt-1">GSTIN: {application.msmeId.gstNumber} &bull; Sector: {application.msmeId.industryType} &bull; Bracket: {application.msmeId.turnoverRange}</p>
          </div>

          {application.status === 'PENDING' && (
            <div className="flex items-center gap-3">
              <button 
                onClick={() => handleDecision('REJECTED')}
                className="flex items-center gap-2 px-4 py-2 border border-rose-900/35 hover:bg-rose-950/20 text-rose-400 rounded-lg text-sm font-semibold transition-all"
              >
                <XCircle className="h-4 w-4" />
                Reject Loan
              </button>
              <button 
                onClick={() => handleDecision('APPROVED')}
                className="flex items-center gap-2 px-5 py-2 bg-gradient-to-r from-accent-cyan to-accent-teal hover:shadow-glow-cyan text-background rounded-lg text-sm font-semibold transition-all"
              >
                <CheckCircle className="h-4 w-4" />
                Approve Loan
              </button>
            </div>
          )}
        </div>

        {/* Dossier Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Circular Score Gauge Card */}
          <div className="glass-card rounded-2xl p-8 border-zinc-800 flex flex-col justify-between items-center text-center">
            <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">calculated trust score</span>
            <div className="relative flex items-center justify-center w-40 h-40 my-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" stroke="#18181b" strokeWidth="6" fill="transparent" />
                <circle cx="50" cy="50" r="40" stroke="#06b6d4" strokeWidth="6" fill="transparent" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * score) / 1000} strokeLinecap="round" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="font-outfit font-extrabold text-4xl text-zinc-100">{score}</span>
                <span className="text-[10px] text-accent-cyan font-bold tracking-widest mt-1">{financialProfile.riskCategory} RISK</span>
              </div>
            </div>

            <div className="w-full space-y-3 pt-6 border-t border-zinc-800/60 text-left text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-500">Requested Capital:</span>
                <span className="text-zinc-200 font-semibold">₹{application.requestedAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Interest Offer rate:</span>
                <span className="text-accent-cyan font-semibold">{application.suggestedInterestRate}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Approve Probability:</span>
                <span className="text-zinc-200 font-semibold">{application.approvalProbability}%</span>
              </div>
            </div>
          </div>

          {/* Metric Radar Chart */}
          <div className="glass-card rounded-2xl p-6 border-zinc-800 lg:col-span-2 flex flex-col justify-between">
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Underwriting Radar metrics</h3>
            <div className="w-full h-[240px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#27272a" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 250]} tick={{ fill: '#71717a' }} />
                  <Radar name="Metrics" dataKey="value" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Third Row: SHAP factors & Fraud check */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Fraud Shield Check */}
          <div className="glass-card rounded-2xl p-6 border-zinc-800 flex flex-col justify-between">
            <div>
              <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-accent-rose" />
                Fraud cycle loops
              </h3>
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Circular Billing loops</span>
                  <span className={`text-sm font-semibold mt-1.5 inline-block px-3 py-1 rounded-full ${
                    financialProfile.fraudProbability > 0.6 
                      ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                      : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                  }`}>
                    {financialProfile.fraudProbability > 0.6 ? 'High Anomaly flag' : 'Cleared (0 Cycle Loops)'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Fraud Probability</span>
                  <span className="text-xl font-extrabold text-zinc-200">{(financialProfile.fraudProbability * 100).toFixed(0)}%</span>
                </div>
              </div>
            </div>
            
            <p className="text-xs text-zinc-500 font-light leading-relaxed border-t border-zinc-800/60 pt-4 mt-6">
              AI model scanned 100% of GST connections. Loop score identifies duplicate invoices or circular round-tripping cash flows.
            </p>
          </div>

          {/* Explainable AI Factor list */}
          <div className="glass-card rounded-2xl p-6 border-zinc-800 lg:col-span-2">
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Explainable AI Credits ledger analysis (SHAP value mappings)</h3>
            <div className="space-y-6">
              <div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">Contributing Strengths (+ points)</span>
                <ul className="space-y-2">
                  {financialProfile.contributingFactors.map((f, i) => (
                    <li key={i} className="text-sm text-zinc-300 font-light flex items-start gap-2">
                      <span className="text-emerald-400 mt-1">&bull;</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block mb-2">Risk deductions (- points)</span>
                <ul className="space-y-2">
                  {financialProfile.riskFactors.map((r, i) => (
                    <li key={i} className="text-sm text-zinc-300 font-light flex items-start gap-2">
                      <span className="text-amber-400 mt-1">&bull;</span>
                      {r}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-outfit font-extrabold text-3xl text-zinc-100 flex items-center gap-2.5">
          <Users className="h-7 w-7 text-accent-cyan" />
          MSME Underwriting Pipeline
        </h1>
        <p className="text-zinc-500 text-sm mt-1 font-light">
          Review alternate credit profiles, evaluate automated fraud flags, and manage loan applications.
        </p>
      </div>

      {/* Applications Pipeline Queue list */}
      <div className="glass-card rounded-2xl p-6 border-zinc-800/80">
        {pipeline.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800/80 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Trust Score</th>
                  <th className="py-3 px-4">requested credit</th>
                  <th className="py-3 px-4">Fraud probability</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-sm font-light text-zinc-300">
                {pipeline.map((app) => (
                  <tr key={app._id} className="hover:bg-zinc-900/20 transition-all">
                    <td className="py-3.5 px-4 font-semibold text-zinc-200">
                      <div>
                        <span>{app.msme?.businessName}</span>
                        <span className="text-[10px] text-zinc-500 block font-light mt-0.5">{app.msme?.industryType} &bull; {app.msme?.gstNumber}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-outfit font-extrabold text-zinc-100">{app.trustScore || 'N/A'}</span>
                      <span className={`text-[10px] font-bold tracking-wider block mt-0.5 ${
                        app.riskCategory === 'LOW' 
                          ? 'text-emerald-400' 
                          : app.riskCategory === 'HIGH' 
                          ? 'text-rose-400' 
                          : 'text-amber-400'
                      }`}>
                        {app.riskCategory}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold">₹{app.requestedAmount.toLocaleString()}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-bold ${
                        app.fraudProbability > 0.6 
                          ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' 
                          : 'bg-emerald-500/10 text-emerald-400'
                      }`}>
                        {(app.fraudProbability * 100).toFixed(0)}%
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        app.status === 'APPROVED' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : app.status === 'REJECTED' 
                          ? 'bg-rose-500/10 text-rose-400' 
                          : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {app.status === 'PENDING' && <Clock className="h-3.5 w-3.5" />}
                        {app.status === 'APPROVED' && <CheckCircle className="h-3.5 w-3.5" />}
                        {app.status === 'REJECTED' && <XCircle className="h-3.5 w-3.5" />}
                        {app.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleSelectApp(app._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-zinc-800 hover:border-accent-cyan text-zinc-400 hover:text-accent-cyan text-xs font-semibold rounded-lg transition-all"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Audit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-zinc-600 text-sm font-light">
            No applicant submissions currently logged in pipeline.
          </div>
        )}
      </div>
    </div>
  );
};

export default BankDashboard;
