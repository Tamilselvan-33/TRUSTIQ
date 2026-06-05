const mongoose = require('mongoose');

const MsmeProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  businessName: {
    type: String,
    required: true,
    trim: true
  },
  gstNumber: {
    type: String,
    required: true,
    unique: true,
    match: [/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GSTIN format']
  },
  industryType: {
    type: String,
    enum: ['Manufacturing', 'Retail', 'Wholesale', 'Services', 'Logistics'],
    required: true
  },
  turnoverRange: {
    type: String,
    enum: ['Micro (< ₹5Cr)', 'Small (₹5Cr - ₹75Cr)', 'Medium (₹75Cr - ₹250Cr)'],
    required: true
  },
  registrationDate: {
    type: Date,
    required: true
  }
});

MsmeProfileSchema.index({ gstNumber: 1 });
MsmeProfileSchema.index({ userId: 1 });

module.exports = mongoose.model('MsmeProfile', MsmeProfileSchema);
