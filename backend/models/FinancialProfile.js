const mongoose = require('mongoose');

const FinancialProfileSchema = new mongoose.Schema({
  msmeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MsmeProfile',
    required: true,
    unique: true
  },
  currentTrustScore: {
    type: Number,
    required: true,
    min: 0,
    max: 1000,
    default: 500
  },
  fraudProbability: {
    type: Number,
    min: 0,
    max: 1,
    default: 0.0
  },
  riskCategory: {
    type: String,
    enum: ['VERY LOW', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'MEDIUM'
  },
  scoreBreakdown: {
    gstCompliance: { type: Number, default: 0 },
    invoiceConsistency: { type: Number, default: 0 },
    transactionBehavior: { type: Number, default: 0 },
    paymentDiscipline: { type: Number, default: 0 }
  },
  contributingFactors: [{ type: String }],
  riskFactors: [{ type: String }],
  lastUpdatedAt: {
    type: Date,
    default: Date.now
  }
});

FinancialProfileSchema.index({ msmeId: 1 });
FinancialProfileSchema.index({ currentTrustScore: -1 });

module.exports = mongoose.model('FinancialProfile', FinancialProfileSchema);
