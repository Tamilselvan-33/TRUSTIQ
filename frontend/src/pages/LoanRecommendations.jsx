import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Coins, CheckCircle, Clock, AlertCircle, Building } from 'lucide-react';

const LoanRecommendations = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loans, setLoans] = useState([]);
  const [applied, setApplied] = useState(false);
  const [appliedId, setAppliedId] = useState('');

  const fetchLoansInfo = async () => {
    try {
      const res = await axios.get('/api/v1/msme/dashboard');
      if (res.data.success) {
        setData(res.data.data);
      }
      
      // Fetch historical loan apps
      const loanRes = await axios.get('/api/v1/bank/applications'); // Reuses bank route under JWT roles mapping
      if (loanRes.data.success) {
        // Filter applications belonging only to this specific MSME Profile
        const myProfileId = res.data.data.profile._id;
        const myLoans = loanRes.data.data.filter(app => app.msme._id === myProfileId);
        setLoans(myLoans);
      }
    } catch (err) {
      console.error('Failed to load loan matches:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoansInfo();
  }, []);

  const handleApply = async (offer) => {
    setApplied(true);
    setAppliedId(offer.bankName);
    try {
      const res = await axios.post('/api/v1/loans/apply', {
        requestedAmount: offer.eligibleAmount
      });
      if (res.data.success) {
        fetchLoansInfo();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit loan application');
      setApplied(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] text-zinc-400">
        Matching credit options...
      </div>
    );
  }

  const { financialProfile, recommendations } = data;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-outfit font-extrabold text-3xl text-zinc-100 flex items-center gap-2.5">
          <Coins className="h-7 w-7 text-accent-cyan" />
          Pre-Approved Capital Matcher
        </h1>
        <p className="text-zinc-500 text-sm mt-1 font-light">
          Unlock institutional lines of credit matched directly to your Alternate Trust Score ({financialProfile.currentTrustScore}).
        </p>
      </div>

      {/* Recommended Loan Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {recommendations.map((offer) => {
          const isPreviouslyApplied = loans.some(l => l.requestedAmount === offer.eligibleAmount && l.status === 'PENDING');
          return (
            <div 
              key={offer.bankName} 
              className="glass-card rounded-2xl p-6 border-zinc-800 flex flex-col justify-between hover:border-zinc-700/80 transition-all"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-lg text-zinc-400">
                    <Building className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-outfit font-bold text-lg text-zinc-100">{offer.bankName}</h3>
                    <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wide">Business Credit line</span>
                  </div>
                </div>
                <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border ${
                  offer.riskTag === 'LOW' 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : 'bg-amber-500/10 border-amber-500/20 text-amber-400'
                }`}>
                  {offer.riskTag} RISK
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 border-y border-zinc-800/60 py-4 mb-6">
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Eligible Amount</span>
                  <span className="text-base font-extrabold text-zinc-100">₹{(offer.eligibleAmount / 100000).toFixed(1)}L</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Interest Rate</span>
                  <span className="text-base font-extrabold text-accent-cyan">{offer.interestRate}% p.a.</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Approval likelihood</span>
                  <span className="text-base font-extrabold text-zinc-100">{offer.probability}</span>
                </div>
              </div>

              <button
                disabled={isPreviouslyApplied || (applied && appliedId === offer.bankName)}
                onClick={() => handleApply(offer)}
                className={`w-full py-2.5 font-semibold text-sm rounded-lg transition-all ${
                  isPreviouslyApplied 
                    ? 'bg-zinc-800 text-zinc-500 border border-zinc-700 cursor-not-allowed' 
                    : 'bg-gradient-to-r from-accent-cyan to-accent-teal text-background hover:shadow-glow-cyan'
                }`}
              >
                {isPreviouslyApplied ? 'Application Pending' : 'Apply Instantly'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Submitted Loan Pipeline Table */}
      <div className="glass-card rounded-2xl p-6 border-zinc-800/80">
        <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider mb-4">Application History Ledger</h3>
        {loans.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800/80 text-zinc-500 text-xs font-bold uppercase tracking-wider">
                  <th className="py-3 px-4">Offer Amount</th>
                  <th className="py-3 px-4">Interest rate</th>
                  <th className="py-3 px-4">Submission Date</th>
                  <th className="py-3 px-4">Decision Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-sm font-light text-zinc-300">
                {loans.map((loan) => (
                  <tr key={loan._id}>
                    <td className="py-3.5 px-4 font-semibold text-zinc-200">₹{loan.requestedAmount.toLocaleString()}</td>
                    <td className="py-3.5 px-4">{loan.suggestedInterestRate}%</td>
                    <td className="py-3.5 px-4">{new Date(loan.submittedAt).toLocaleDateString('en-IN')}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                        loan.status === 'APPROVED' 
                          ? 'bg-emerald-500/10 text-emerald-400' 
                          : loan.status === 'REJECTED' 
                          ? 'bg-rose-500/10 text-rose-400' 
                          : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {loan.status === 'PENDING' && <Clock className="h-3.5 w-3.5" />}
                        {loan.status === 'APPROVED' && <CheckCircle className="h-3.5 w-3.5" />}
                        {loan.status === 'REJECTED' && <AlertCircle className="h-3.5 w-3.5" />}
                        {loan.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-8 text-center text-zinc-600 text-sm font-light">
            No active loan submissions recorded. Unlock pre-approved capital above.
          </div>
        )}
      </div>
    </div>
  );
};

export default LoanRecommendations;
