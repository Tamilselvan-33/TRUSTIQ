const LoanApplication = require('../models/LoanApplication');
const MsmeProfile = require('../models/MsmeProfile');
const FinancialProfile = require('../models/FinancialProfile');

// @desc    Apply for a credit offer
// @route   POST /api/v1/loans/apply
// @access  Private (MSME role)
exports.applyLoan = async (req, res, next) => {
  try {
    const profile = await MsmeProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, error: 'MSME profile not registered' });
    }

    const finProfile = await FinancialProfile.findOne({ msmeId: profile._id });
    if (!finProfile) {
      return res.status(400).json({ success: false, error: 'Financial profile incomplete. Upload tax data first.' });
    }

    const score = finProfile.currentTrustScore;

    // Calculate details matching score index
    const eligibleAmount = score >= 720 ? 2000000 : score >= 550 ? 1000000 : 300000;
    const suggestedInterestRate = score >= 850 ? 9.5 : score >= 720 ? 11.5 : score >= 550 ? 14.0 : 16.5;
    const approvalProbability = score >= 850 ? 95 : score >= 720 ? 85 : score >= 550 ? 60 : 35;

    const loan = await LoanApplication.create({
      msmeId: profile._id,
      requestedAmount: req.body.requestedAmount || eligibleAmount,
      eligibleAmount,
      suggestedInterestRate,
      approvalProbability,
      riskCategory: finProfile.riskCategory,
      status: 'PENDING'
    });

    res.status(201).json({
      success: true,
      data: loan
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all MSME loan pipelines
// @route   GET /api/v1/bank/applications
// @access  Private (BANK_OFFICER role)
exports.getApplications = async (req, res, next) => {
  try {
    const applications = await LoanApplication.find()
      .populate({
        path: 'msmeId',
        select: 'businessName gstNumber industryType turnoverRange'
      })
      .sort({ submittedAt: -1 });

    // Enhance payload with financial scores
    const enhancedApps = await Promise.all(
      applications.map(async (app) => {
        if (!app.msmeId) return null;
        const finProfile = await FinancialProfile.findOne({ msmeId: app.msmeId._id });
        return {
          _id: app._id,
          msme: app.msmeId,
          requestedAmount: app.requestedAmount,
          eligibleAmount: app.eligibleAmount,
          suggestedInterestRate: app.suggestedInterestRate,
          approvalProbability: app.approvalProbability,
          riskCategory: app.riskCategory,
          status: app.status,
          submittedAt: app.submittedAt,
          trustScore: finProfile ? finProfile.currentTrustScore : null,
          fraudProbability: finProfile ? finProfile.fraudProbability : 0
        };
      })
    );

    res.status(200).json({
      success: true,
      data: enhancedApps.filter(a => a !== null)
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single MSME audit dossier
// @route   GET /api/v1/bank/application/:id
// @access  Private (BANK_OFFICER role)
exports.getApplicationDetail = async (req, res, next) => {
  try {
    const application = await LoanApplication.findById(req.params.id).populate('msmeId');
    if (!application) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }

    const finProfile = await FinancialProfile.findOne({ msmeId: application.msmeId._id });

    res.status(200).json({
      success: true,
      data: {
        application,
        financialProfile: finProfile
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update loan application decision status
// @route   PATCH /api/v1/bank/loans/:id/status
// @access  Private (BANK_OFFICER role)
exports.updateLoanStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Status must be APPROVED or REJECTED' });
    }

    const application = await LoanApplication.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!application) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      data: application
    });
  } catch (error) {
    next(error);
  }
};
