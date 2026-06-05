const axios = require('axios');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

/**
 * Calculates a local fallback score if the Python FastAPI server is offline.
 * This guarantees the system works in offline/restricted sandbox environments.
 */
const calculateLocalFallback = (metrics) => {
  let baseScore = 400.0;
  const gst_contrib = (metrics.gst_compliance || 0.5) * 250.0;
  const invoice_contrib = (metrics.invoice_paid_ratio || 0.5) * 200.0;
  const stability_contrib = (metrics.revenue_stability_index || 0.5) * 200.0;
  
  const payment_penalty = Math.min((metrics.average_payment_delay || 15) / 60.0, 1.0) * 150.0;
  const supplier_penalty = Math.min((metrics.supplier_settlement_speed || 15) / 60.0, 1.0) * 100.0;
  const fraud_penalty = (metrics.circular_invoice_score || 0.0) * 100.0;
  
  const score = Math.round(Math.max(Math.min(baseScore + gst_contrib + invoice_contrib + stability_contrib - payment_penalty - supplier_penalty - fraud_penalty, 1000), 100));
  
  let riskCategory = "MEDIUM";
  if (score >= 850) riskCategory = "VERY LOW";
  else if (score >= 720) riskCategory = "LOW";
  else if (score >= 550) riskCategory = "MEDIUM";
  else if (score >= 350) riskCategory = "HIGH";
  else riskCategory = "CRITICAL";

  const contributingFactors = [];
  const riskFactors = [];

  if ((metrics.gst_compliance || 0.5) >= 0.9) contributingFactors.append("Consistent tax filing history");
  else riskFactors.push("Gaps in monthly GST compliance");

  if ((metrics.average_payment_delay || 15) > 20) riskFactors.push("Extended collections payment delay");
  else contributingFactors.push("Punctual customer collections cycle");

  if ((metrics.circular_invoice_score || 0.0) > 0.4) riskFactors.push("Suspicious transactions anomaly warning");

  const eligibleAmount = score >= 720 ? 2000000 : score >= 550 ? 1000000 : score >= 350 ? 300000 : 0;
  const suggestedInterestRate = score >= 850 ? 9.5 : score >= 720 ? 11.5 : score >= 550 ? 14.0 : 16.5;
  const approvalProbability = score >= 850 ? 95 : score >= 720 ? 85 : score >= 550 ? 60 : 35;
  const fraudProbability = Math.min(Math.max((metrics.circular_invoice_score || 0.0) * 0.8, 0.0), 1.0);

  return {
    score,
    riskCategory,
    scoreBreakdown: {
      gstCompliance: Math.round(gst_contrib),
      invoiceConsistency: Math.round(invoice_contrib),
      transactionBehavior: Math.round(stability_contrib),
      paymentDiscipline: Math.round(250 - payment_penalty - supplier_penalty)
    },
    contributingFactors,
    riskFactors,
    loanRecommendation: {
      eligibleAmount,
      suggestedInterestRate,
      approvalProbability,
      riskCategory
    },
    fraudDetection: {
      probability: fraudProbability,
      riskLevel: fraudProbability > 0.6 ? "HIGH" : fraudProbability > 0.3 ? "MEDIUM" : "LOW",
      explanation: "Local analysis execution fallback - cycle anomalies calculated locally."
    }
  };
};

exports.getScoreMetrics = async (metrics) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/ai/v1/analyze`, metrics, { timeout: 3000 });
    return response.data;
  } catch (error) {
    console.warn(`AI Service connection error: ${error.message}. Executing local scoring algorithm fallback.`);
    return calculateLocalFallback(metrics);
  }
};

exports.getSimulationScore = async (simulationData) => {
  try {
    const response = await axios.post(`${AI_SERVICE_URL}/ai/v1/simulate`, simulationData, { timeout: 3000 });
    return response.data;
  } catch (error) {
    console.warn(`AI Service simulation error: ${error.message}. Running local simulator engine fallback.`);
    const current = calculateLocalFallback(simulationData.current_metrics);
    
    // Compute simulated adjustments
    const simGst = Math.min((simulationData.current_metrics.gst_compliance || 0.5) * (1 + (simulationData.supplier_discipline_pct || 0) / 100), 1.0);
    const simPaid = Math.min((simulationData.current_metrics.invoice_paid_ratio || 0.5) * (1 + (simulationData.revenue_growth_pct || 0) / 100), 1.0);
    const simDelay = Math.max((simulationData.current_metrics.average_payment_delay || 15) * (1 - (simulationData.payment_speedup_pct || 0) / 100), 0.0);
    const simStability = Math.min((simulationData.current_metrics.revenue_stability_index || 0.5) * (1 + (simulationData.revenue_growth_pct || 0) / 200), 1.0);
    const simSupplier = Math.max((simulationData.current_metrics.supplier_settlement_speed || 15) * (1 - (simulationData.supplier_discipline_pct || 0) / 100), 0.0);
    
    const simulated = calculateLocalFallback({
      gst_compliance: simGst,
      invoice_paid_ratio: simPaid,
      average_payment_delay: simDelay,
      revenue_stability_index: simStability,
      supplier_settlement_speed: simSupplier,
      circular_invoice_score: simulationData.current_metrics.circular_invoice_score
    });

    const diff = simulated.score - current.score;
    const loanDiff = simulated.loanRecommendation.eligibleAmount - current.loanRecommendation.eligibleAmount;
    
    return {
      currentScore: current.score,
      predictedScore: simulated.score,
      difference: diff,
      expectedLoanImpact: loanDiff > 0 
        ? `Eligible loan amount increases by ₹${loanDiff.toLocaleString()} and interest rate drops.` 
        : 'Score boosted; continue improving payment intervals to unlock benefits.',
      simulatedBreakdown: simulated.scoreBreakdown
    };
  }
};
