const mongoose = require('mongoose');

const InvoiceSchema = new mongoose.Schema({
  msmeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MsmeProfile',
    required: true
  },
  invoiceNumber: { type: String, required: true },
  amount: { type: Number, required: true },
  type: { type: String, enum: ['INBOUND', 'OUTBOUND'], required: true },
  status: { type: String, enum: ['PAID', 'UNPAID', 'OVERDUE'], required: true },
  issueDate: { type: Date, required: true },
  dueDate: { type: Date, required: true },
  paidDate: { type: Date },
  counterpartyGstin: { type: String, required: true },
  isDuplicate: { type: Boolean, default: false },
  anomalyScore: { type: Number, default: 0.0 }
});

InvoiceSchema.index({ msmeId: 1, type: 1, status: 1 });
InvoiceSchema.index({ invoiceNumber: 1 });

module.exports = mongoose.model('Invoice', InvoiceSchema);
