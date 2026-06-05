const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Models
const User = require('../models/User');
const MsmeProfile = require('../models/MsmeProfile');
const FinancialProfile = require('../models/FinancialProfile');
const Invoice = require('../models/Invoice');
const LoanApplication = require('../models/LoanApplication');

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/trustiq';

const seedData = async () => {
  try {
    console.log('Connecting to database for seeding...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected. Clearing existing collections...');

    // Clear existing
    await User.deleteMany();
    await MsmeProfile.deleteMany();
    await FinancialProfile.deleteMany();
    await Invoice.deleteMany();
    await LoanApplication.deleteMany();

    console.log('Collections cleared. Generating seeds...');

    // 1. Create Core Users
    // Hash passwords manually to speed up seeding insert
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const users = await User.insertMany([
      { email: 'owner@trustiq.com', password: hashedPassword, role: 'MSME' },
      { email: 'banker@trustiq.com', password: hashedPassword, role: 'BANK_OFFICER' },
      { email: 'admin@trustiq.com', password: hashedPassword, role: 'ADMIN' },
      { email: 'buyer@trustiq.com', password: hashedPassword, role: 'MSME' } // alternate profile
    ]);

    const ownerUser = users[0];
    const alternateUser = users[3];

    console.log('Users created. Generating MSME profiles...');

    // 2. Create MSME profiles
    const msmeProfiles = await MsmeProfile.insertMany([
      {
        userId: ownerUser._id,
        businessName: 'Vortex Manufacturing Pvt Ltd',
        gstNumber: '27AAAAA0000A1Z2',
        industryType: 'Manufacturing',
        turnoverRange: 'Small (₹5Cr - ₹75Cr)',
        registrationDate: new Date('2021-04-15')
      },
      {
        userId: alternateUser._id,
        businessName: 'Apex Exports & Logistics',
        gstNumber: '27BBBBB1111B1Z3',
        industryType: 'Logistics',
        turnoverRange: 'Micro (< ₹5Cr)',
        registrationDate: new Date('2023-01-10')
      }
    ]);

    const primaryMsme = msmeProfiles[0];
    const alternateMsme = msmeProfiles[1];

    console.log('MSME Profiles created. Generating Financial Profiles...');

    // 3. Create Financial Profiles with varying score profiles
    // Primary is healthy
    const finProfiles = await FinancialProfile.insertMany([
      {
        msmeId: primaryMsme._id,
        currentTrustScore: 785,
        fraudProbability: 0.08,
        riskCategory: 'LOW',
        scoreBreakdown: {
          gstCompliance: 235,
          invoiceConsistency: 180,
          transactionBehavior: 185,
          paymentDiscipline: 185
        },
        contributingFactors: [
          'Excellent GST filing consistency: 98% filed on time',
          'Disciplined supplier payment turnaround: average 8 days',
          'Extremely stable monthly revenue turnover structure'
        ],
        riskFactors: [
          'Slight increase in customer collection times last quarter'
        ]
      },
      {
        msmeId: alternateMsme._id,
        currentTrustScore: 420,
        fraudProbability: 0.72,
        riskCategory: 'HIGH',
        scoreBreakdown: {
          gstCompliance: 110,
          invoiceConsistency: 85,
          transactionBehavior: 105,
          paymentDiscipline: 120
        },
        contributingFactors: [
          'Stable industry risk profile for export categories'
        ],
        riskFactors: [
          'Circular loop transaction patterns flagged in invoice records',
          'Poor GST filing compliance: 42% on-time filings',
          'Extended customer collection delay average: 46 days'
        ]
      }
    ]);

    console.log('Financial Profiles created. Generating Invoices...');

    // 4. Create Invoices
    const invoiceSeeds = [
      // Vortex Manufacturing Invoices
      {
        msmeId: primaryMsme._id,
        invoiceNumber: 'VORT-2026-001',
        amount: 450000,
        type: 'OUTBOUND',
        status: 'PAID',
        issueDate: new Date('2026-02-01'),
        dueDate: new Date('2026-03-01'),
        paidDate: new Date('2026-02-28'),
        counterpartyGstin: '27DDDDD3333D1Z5'
      },
      {
        msmeId: primaryMsme._id,
        invoiceNumber: 'VORT-2026-002',
        amount: 820000,
        type: 'OUTBOUND',
        status: 'PAID',
        issueDate: new Date('2026-02-15'),
        dueDate: new Date('2026-03-15'),
        paidDate: new Date('2026-03-12'),
        counterpartyGstin: '27EEEEE4444E1Z6'
      },
      {
        msmeId: primaryMsme._id,
        invoiceNumber: 'VORT-2026-003',
        amount: 350000,
        type: 'OUTBOUND',
        status: 'UNPAID',
        issueDate: new Date('2026-03-01'),
        dueDate: new Date('2026-04-01'),
        counterpartyGstin: '27DDDDD3333D1Z5'
      },
      {
        msmeId: primaryMsme._id,
        invoiceNumber: 'VORT-2026-004',
        amount: 120000,
        type: 'INBOUND',
        status: 'PAID',
        issueDate: new Date('2026-02-10'),
        dueDate: new Date('2026-03-10'),
        paidDate: new Date('2026-02-20'),
        counterpartyGstin: '27FFFFF5555F1Z7'
      },
      // Apex Exports (Fraudulent Patterns Loop)
      {
        msmeId: alternateMsme._id,
        invoiceNumber: 'APEX-2026-101',
        amount: 1500000,
        type: 'OUTBOUND',
        status: 'PAID',
        issueDate: new Date('2026-01-05'),
        dueDate: new Date('2026-02-05'),
        paidDate: new Date('2026-02-04'),
        counterpartyGstin: '27AAAAA0000A1Z2' // Circular: references back to primaryMsme
      },
      {
        msmeId: alternateMsme._id,
        invoiceNumber: 'APEX-2026-102',
        amount: 1500000,
        type: 'INBOUND',
        status: 'PAID',
        issueDate: new Date('2026-01-06'),
        dueDate: new Date('2026-02-06'),
        paidDate: new Date('2026-02-05'),
        counterpartyGstin: '27AAAAA0000A1Z2' // Loop back
      }
    ];

    await Invoice.insertMany(invoiceSeeds);

    console.log('Invoices created. Generating Loan Applications...');

    // 5. Create Loan Applications
    await LoanApplication.insertMany([
      {
        msmeId: primaryMsme._id,
        requestedAmount: 1500000,
        eligibleAmount: 2000000,
        suggestedInterestRate: 11.5,
        approvalProbability: 88,
        riskCategory: 'LOW',
        status: 'PENDING'
      },
      {
        msmeId: alternateMsme._id,
        requestedAmount: 1000000,
        eligibleAmount: 300000,
        suggestedInterestRate: 16.5,
        approvalProbability: 35,
        riskCategory: 'HIGH',
        status: 'PENDING'
      }
    ]);

    console.log('Database seeding successfully finished!');
    process.exit(0);
  } catch (error) {
    console.error(`Error seeding database: ${error.message}`);
    process.exit(1);
  }
};

seedData();
