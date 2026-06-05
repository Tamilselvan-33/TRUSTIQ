const mongoose = require('mongoose');

const LoanApplicationSchema = new mongoose.Schema({
  msmeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MsmeProfile',
    required: true
  },
  requestedAmount: { type: Number, required: true },
  eligibleAmount: { type: Number, required: true },
  suggestedInterestRate: { type: Number, required: true },
  approvalProbability: { type: Number, required: true },
  riskCategory: { type: String, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  submittedAt: { type: Date, default: Date.now }
});

LoanApplicationSchema.index({ msmeId: 1 });
LoanApplicationSchema.index({ status: 1 });

module.exports = mongoose.model('LoanApplication', LoanApplicationSchema);
