const fs = require('fs');
const csv = require('csv-parser');
const MsmeProfile = require('../models/MsmeProfile');
const FinancialProfile = require('../models/FinancialProfile');
const Invoice = require('../models/Invoice');
const LoanApplication = require('../models/LoanApplication');
const aiService = require('../services/aiService');

// Helper: Calculate default metrics for analysis
const calculateMetricsFromInvoices = async (msmeId) => {
  const invoices = await Invoice.find({ msmeId });
  if (invoices.length === 0) {
    return {
      gst_compliance: 0.85,
      invoice_paid_ratio: 0.80,
      average_payment_delay: 12,
      revenue_stability_index: 0.75,
      supplier_settlement_speed: 10,
      circular_invoice_score: 0.1
    };
  }

  const outbound = invoices.filter(inv => inv.type === 'OUTBOUND');
  const inbound = invoices.filter(inv => inv.type === 'INBOUND');

  const paidOutbound = outbound.filter(inv => inv.status === 'PAID');
  const invoice_paid_ratio = outbound.length > 0 ? (paidOutbound.length / outbound.length) : 0.8;

  let totalDelay = 0;
  let delayCount = 0;
  outbound.forEach(inv => {
    if (inv.paidDate && inv.dueDate) {
      const diffTime = Math.abs(new Date(inv.paidDate) - new Date(inv.dueDate));
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (new Date(inv.paidDate) > new Date(inv.dueDate)) {
        totalDelay += diffDays;
        delayCount++;
      }
    }
  });
  const average_payment_delay = delayCount > 0 ? (totalDelay / delayCount) : 10;

  // Let's compute supplier settlement delays
  let supplierDelay = 0;
  let supplierCount = 0;
  inbound.forEach(inv => {
    if (inv.paidDate && inv.dueDate) {
      const diffTime = Math.abs(new Date(inv.paidDate) - new Date(inv.dueDate));
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (new Date(inv.paidDate) > new Date(inv.dueDate)) {
        supplierDelay += diffDays;
        supplierCount++;
      }
    }
  });
  const supplier_settlement_speed = supplierCount > 0 ? (supplierDelay / supplierCount) : 12;

  // Check circular invoices (simple loop detection)
  // If multiple transactions of exactly matching values between same GSTINs occur:
  const counterparties = invoices.map(i => i.counterpartyGstin);
  const uniqueCounterparties = [...new Set(counterparties)];
  const circular_invoice_score = uniqueCounterparties.length < counterparties.length * 0.4 ? 0.65 : 0.05;

  return {
    gst_compliance: 0.92, // Default healthy filings simulated
    invoice_paid_ratio,
    average_payment_delay,
    revenue_stability_index: 0.85,
    supplier_settlement_speed,
    circular_invoice_score
  };
};

// @desc    Get MSME dashboard overview
// @route   GET /api/v1/msme/dashboard
// @access  Private (MSME role)
exports.getDashboard = async (req, res, next) => {
  try {
    const profile = await MsmeProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(200).json({ success: true, onboardingRequired: true });
    }

    let finProfile = await FinancialProfile.findOne({ msmeId: profile._id });
    if (!finProfile) {
      // Initialize a standard profile
      finProfile = await FinancialProfile.create({
        msmeId: profile._id,
        currentTrustScore: 650,
        scoreBreakdown: {
          gstCompliance: 180,
          invoiceConsistency: 140,
          transactionBehavior: 160,
          paymentDiscipline: 170
        },
        contributingFactors: ["Stable revenue index", "No recent overdue filings"],
        riskFactors: ["Awaiting raw invoice upload history"]
      });
    }

    // Recommended Loans based on current profile score
    const loanRecommendations = [];
    const score = finProfile.currentTrustScore;
    if (score >= 500) {
      loanRecommendations.push({
        bankName: "HDFC Business Credit",
        interestRate: score >= 720 ? 10.5 : 13.5,
        eligibleAmount: score >= 720 ? 2500000 : 1000000,
        tenure: "36 Months",
        probability: score >= 720 ? "High (92%)" : "Medium (60%)",
        riskTag: score >= 720 ? "LOW" : "MEDIUM"
      });
      loanRecommendations.push({
        bankName: "SBI MSME Mitra",
        interestRate: score >= 850 ? 9.2 : 12.0,
        eligibleAmount: score >= 720 ? 3500000 : 1500000,
        tenure: "48 Months",
        probability: score >= 850 ? "Excellent (95%)" : "Medium (55%)",
        riskTag: score >= 720 ? "LOW" : "MEDIUM"
      });
    } else {
      loanRecommendations.push({
        bankName: "Micro Finance Fund",
        interestRate: 17.5,
        eligibleAmount: 200000,
        tenure: "12 Months",
        probability: "Low (35%)",
        riskTag: "HIGH"
      });
    }

    const invoices = await Invoice.find({ msmeId: profile._id }).limit(10).sort({ issueDate: -1 });

    res.status(200).json({
      success: true,
      data: {
        profile,
        financialProfile: finProfile,
        recommendations: loanRecommendations,
        recentInvoices: invoices
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Register company details
// @route   POST /api/v1/msme/profile
// @access  Private (MSME role)
exports.createProfile = async (req, res, next) => {
  try {
    req.body.userId = req.user._id;
    const existing = await MsmeProfile.findOne({ userId: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, error: 'MSME profile already registered' });
    }

    const profile = await MsmeProfile.create(req.body);

    // Initial scoring trigger using default credentials
    const defaultMetrics = {
      gst_compliance: 0.88,
      invoice_paid_ratio: 0.85,
      average_payment_delay: 10,
      revenue_stability_index: 0.8,
      supplier_settlement_speed: 12,
      circular_invoice_score: 0.05
    };

    const aiAnalysis = await aiService.getScoreMetrics(defaultMetrics);

    const finProfile = await FinancialProfile.create({
      msmeId: profile._id,
      currentTrustScore: aiAnalysis.score,
      fraudProbability: aiAnalysis.fraudProbability,
      riskCategory: aiAnalysis.riskCategory,
      scoreBreakdown: aiAnalysis.scoreBreakdown,
      contributingFactors: aiAnalysis.contributingFactors,
      riskFactors: aiAnalysis.riskFactors
    });

    res.status(201).json({
      success: true,
      profile,
      financialProfile: finProfile
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Invoice CSV Data Upload Center
// @route   POST /api/v1/msme/upload
// @access  Private (MSME role)
exports.uploadData = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Please upload a CSV file' });
    }

    const profile = await MsmeProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, error: 'Complete your profile details before uploading' });
    }

    const results = [];
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', async () => {
        try {
          // Format & insert items to collection
          const batchInvoices = results.map(row => ({
            msmeId: profile._id,
            invoiceNumber: row.invoiceNumber || `INV-${Math.floor(1000 + Math.random() * 9000)}`,
            amount: parseFloat(row.amount || 0),
            type: (row.type || 'OUTBOUND').toUpperCase(),
            status: (row.status || 'PAID').toUpperCase(),
            issueDate: new Date(row.issueDate || Date.now()),
            dueDate: new Date(row.dueDate || Date.now()),
            paidDate: row.paidDate ? new Date(row.paidDate) : null,
            counterpartyGstin: row.counterpartyGstin || '27AAAAA0000A1Z0',
            circular_invoice_score: parseFloat(row.circular_invoice_score || 0)
          }));

          await Invoice.insertMany(batchInvoices);

          // Delete temp upload file
          fs.unlinkSync(req.file.path);

          // Calculate features and update rating score
          const features = await calculateMetricsFromInvoices(profile._id);
          const aiAnalysis = await aiService.getScoreMetrics(features);

          // Update profile in db
          const updatedFinProfile = await FinancialProfile.findOneAndUpdate(
            { msmeId: profile._id },
            {
              currentTrustScore: aiAnalysis.score,
              fraudProbability: aiAnalysis.fraudProbability,
              riskCategory: aiAnalysis.riskCategory,
              scoreBreakdown: aiAnalysis.scoreBreakdown,
              contributingFactors: aiAnalysis.contributingFactors,
              riskFactors: aiAnalysis.riskFactors,
              lastUpdatedAt: Date.now()
            },
            { new: true, upsert: true }
          );

          res.status(200).json({
            success: true,
            message: `Processed ${batchInvoices.length} invoices successfully. Score updated.`,
            financialProfile: updatedFinProfile
          });
        } catch (err) {
          next(err);
        }
      });
  } catch (error) {
    next(error);
  }
};

// @desc    Simulate score parameters
// @route   POST /api/v1/msme/simulate
// @access  Private (MSME role)
exports.simulateScore = async (req, res, next) => {
  try {
    const profile = await MsmeProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, error: 'MSME Profile not found' });
    }

    const features = await calculateMetricsFromInvoices(profile._id);

    const simulationPayload = {
      current_metrics: features,
      revenue_growth_pct: parseFloat(req.body.revenueGrowth || 0),
      payment_speedup_pct: parseFloat(req.body.paymentSpeedImprovement || 0),
      supplier_discipline_pct: parseFloat(req.body.supplierDiscipline || 0)
    };

    const simulationResult = await aiService.getSimulationScore(simulationPayload);

    res.status(200).json({
      success: true,
      data: simulationResult
    });
  } catch (error) {
    next(error);
  }
};
