import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  ArrowUpRight, 
  UploadCloud, 
  CheckCircle, 
  AlertTriangle, 
  Download, 
  Briefcase, 
  Calendar 
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';

const MsmeDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [onboarding, setOnboarding] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState('');
  
  // Onboarding Form State
  const [businessName, setBusinessName] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [industryType, setIndustryType] = useState('Manufacturing');
  const [turnoverRange, setTurnoverRange] = useState('Micro (< ₹5Cr)');
  const [registrationDate, setRegistrationDate] = useState('');
  const [onboardError, setOnboardError] = useState('');

  const fetchDashboard = async () => {
    try {
      const res = await axios.get('/api/v1/msme/dashboard');
      if (res.data.onboardingRequired) {
        setOnboarding(true);
      } else {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleOnboardSubmit = async (e) => {
    e.preventDefault();
    setOnboardError('');
    try {
      const res = await axios.post('/api/v1/msme/profile', {
        businessName,
        gstNumber,
        industryType,
        turnoverRange,
        registrationDate
      });
      if (res.data.success) {
        setOnboarding(false);
        fetchDashboard();
      }
    } catch (err) {
      setOnboardError(err.response?.data?.error || 'Validation failed. Check GSTIN.');
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setUploadSuccess('');
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post('/api/v1/msme/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      if (res.data.success) {
        setUploadSuccess(res.data.message);
        fetchDashboard();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'CSV Parsing Error');
    } finally {
      setUploading(false);
    }
  };

  const downloadSampleCSV = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "invoiceNumber,amount,type,status,issueDate,dueDate,paidDate,counterpartyGstin,circular_invoice_score\n"
      + "INV-1002,120000,OUTBOUND,PAID,2026-05-01,2026-06-01,2026-05-05,27DDDDD3333D1Z5,0.0\n"
      + "INV-1003,340000,OUTBOUND,UNPAID,2026-05-10,2026-06-10,,27EEEEE4444E1Z6,0.0\n"
      + "INV-1004,850000,INBOUND,PAID,2026-05-12,2026-06-12,2026-05-15,27FFFFF5555F1Z7,0.0\n";
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "trustiq_sample_invoices.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-zinc-400">
        Loading credit metrics...
      </div>
    );
  }

  if (onboarding) {
    return (
      <div className="max-w-xl mx-auto glass-card rounded-2xl p-8 border-zinc-800 shadow-glow-cyan/5">
        <h2 className="font-outfit font-extrabold text-2xl text-zinc-100 mb-2">Configure Business Profile</h2>
        <p className="text-zinc-500 text-sm mb-6 font-light">Set up your company profiles to initiate alternate scoring engines.</p>
        
        {onboardError && (
          <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg font-medium">
            {onboardError}
          </div>
        )}

        <form onSubmit={handleOnboardSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Registered Company Name</label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g., Apex Manufacturing Pvt Ltd"
              className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">GSTIN Number</label>
              <input
                type="text"
                required
                value={gstNumber}
                onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                placeholder="27AAAAA0000A1Z2"
                maxLength={15}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Industry Sector</label>
              <select
                value={industryType}
                onChange={(e) => setIndustryType(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
              >
                <option value="Manufacturing">Manufacturing</option>
                <option value="Retail">Retail</option>
                <option value="Wholesale">Wholesale</option>
                <option value="Services">Services</option>
                <option value="Logistics">Logistics</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Turnover Bracket</label>
              <select
                value={turnoverRange}
                onChange={(e) => setTurnoverRange(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
              >
                <option value="Micro (< ₹5Cr)">Micro (&lt; ₹5Cr)</option>
                <option value="Small (₹5Cr - ₹75Cr)">Small (₹5Cr - ₹75Cr)</option>
                <option value="Medium (₹75Cr - ₹250Cr)">Medium (₹75Cr - ₹250Cr)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Registration Date</label>
              <input
                type="date"
                required
                value={registrationDate}
                onChange={(e) => setRegistrationDate(e.target.value)}
                className="w-full px-4 py-2.5 bg-zinc-900 border border-zinc-800 focus:border-accent-cyan text-zinc-100 rounded-lg text-sm transition-all outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-accent-cyan to-accent-teal text-background font-semibold rounded-lg hover:shadow-glow-cyan transition-all mt-6 text-sm"
          >
            Create Company Profile
          </button>
        </form>
      </div>
    );
  }

  const { profile, financialProfile, recommendations, recentInvoices } = data;
  const score = financialProfile.currentTrustScore;

  // Map breakdown metrics to Radar Chart format
  const radarData = [
    { subject: 'GST Compliance', value: financialProfile.scoreBreakdown.gstCompliance, fullMark: 250 },
    { subject: 'Invoice Consistency', value: financialProfile.scoreBreakdown.invoiceConsistency, fullMark: 200 },
    { subject: 'Transaction Behavior', value: financialProfile.scoreBreakdown.transactionBehavior, fullMark: 200 },
    { subject: 'Payment Discipline', value: financialProfile.scoreBreakdown.paymentDiscipline, fullMark: 250 }
  ];

  // Map invoices to Area Chart values
  const revenueHistory = recentInvoices
    .filter(i => i.type === 'OUTBOUND')
    .map(i => ({
      date: new Date(i.issueDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
      amount: i.amount
    }))
    .reverse();

  return (
    <div className="space-y-8">
      {/* Header Profile Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-outfit font-extrabold text-3xl text-zinc-100 flex items-center gap-2.5">
            <Briefcase className="h-7 w-7 text-accent-cyan" />
            {profile.businessName}
          </h1>
          <div className="flex items-center gap-2 mt-1.5 text-zinc-400 text-sm">
            <span className="bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-xs">GSTIN: {profile.gstNumber}</span>
            <span>&bull;</span>
            <span>{profile.industryType}</span>
            <span>&bull;</span>
            <span>{profile.turnoverRange}</span>
          </div>
        </div>

        {/* Invoices Seed File Upload widget */}
        <div className="flex items-center gap-3">
          <button 
            onClick={downloadSampleCSV}
            className="flex items-center gap-2 px-3 py-2 border border-zinc-800 hover:bg-zinc-900 rounded-lg text-xs font-semibold text-zinc-400 hover:text-zinc-200 transition-all"
          >
            <Download className="h-3.5 w-3.5" />
            Sample CSV
          </button>
          
          <label className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-accent-cyan/15 to-accent-teal/15 hover:from-accent-cyan/20 hover:to-accent-teal/20 border border-accent-cyan/35 text-accent-cyan hover:shadow-glow-cyan/5 rounded-lg text-xs font-semibold cursor-pointer transition-all">
            <UploadCloud className="h-4 w-4" />
            {uploading ? 'Processing...' : 'Upload Invoices'}
            <input 
              type="file" 
              accept=".csv" 
              onChange={handleFileUpload} 
              disabled={uploading} 
              className="hidden" 
            />
          </label>
        </div>
      </div>

      {/* Upload success notification */}
      {uploadSuccess && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-lg flex items-center gap-2 font-medium">
          <CheckCircle className="h-4 w-4 flex-shrink-0" />
          {uploadSuccess}
        </div>
      )}

      {/* Main Grid Dash */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* KPI Panel: Gauge Meter */}
        <div className="glass-card rounded-2xl p-8 border-zinc-800/80 flex flex-col justify-between items-center text-center">
          <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">calculated trust score</span>
          
          {/* Progress Circle */}
          <div className="relative flex items-center justify-center w-48 h-48 my-8">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" stroke="#18181b" strokeWidth="6" fill="transparent" />
              <circle 
                cx="50" 
                cy="50" 
                r="40" 
                stroke="#06b6d4" 
                strokeWidth="6" 
                fill="transparent" 
                strokeDasharray="251.2" 
                strokeDashoffset={251.2 - (251.2 * score) / 1000} 
                strokeLinecap="round" 
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-outfit font-extrabold text-5xl text-zinc-100">{score}</span>
              <span className="text-xs text-accent-cyan font-bold tracking-widest mt-1.5">{financialProfile.riskCategory} RISK</span>
            </div>
          </div>

          <div className="w-full grid grid-cols-2 gap-4 border-t border-zinc-800/60 pt-6">
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide block">Fraud probability</span>
              <span className="text-lg font-bold text-zinc-200 mt-0.5">{(financialProfile.fraudProbability * 100).toFixed(0)}%</span>
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide block">Score stability</span>
              <span className="text-lg font-bold text-emerald-400 mt-0.5">HIGH</span>
            </div>
          </div>
        </div>

        {/* Radar Metric Breakdown */}
        <div className="glass-card rounded-2xl p-6 border-zinc-800/80 flex flex-col justify-between lg:col-span-2">
          <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Metric Contribution Map</h3>
          <div className="w-full h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#27272a" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 250]} tick={{ fill: '#71717a' }} />
                <Radar 
                  name="Metrics Score" 
                  dataKey="value" 
                  stroke="#06b6d4" 
                  fill="#06b6d4" 
                  fillOpacity={0.2} 
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Second Grid: Timeline and Factors */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Contributing & Risk Factors list */}
        <div className="glass-card rounded-2xl p-6 border-zinc-800/80 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-emerald-400" />
              Score Strengths
            </h3>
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
            <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3.5 flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Risk Factors (Deductions)
            </h3>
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

        {/* Invoice revenue timeline */}
        <div className="glass-card rounded-2xl p-6 border-zinc-800/80 lg:col-span-2 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-1">Invoice Collection Velocity</h3>
            <p className="text-xs text-zinc-500 font-light mb-4">Historical record of outbound invoice values processed by ledger.</p>
          </div>
          <div className="w-full h-[220px]">
            {revenueHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueHistory}>
                  <defs>
                    <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#71717a" fontSize={10} />
                  <YAxis stroke="#71717a" fontSize={10} />
                  <Tooltip contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a' }} />
                  <Area type="monotone" dataKey="amount" stroke="#06b6d4" fillOpacity={1} fill="url(#colorAmt)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full text-zinc-600 text-sm">
                No invoices logged yet. Try uploading sample CSV.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MsmeDashboard;
