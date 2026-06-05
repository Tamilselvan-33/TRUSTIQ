const express = require('express');
const router = express.Router();
const { applyLoan, getApplications, getApplicationDetail, updateLoanStatus } = require('../controllers/loanController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// MSME Route
router.post('/apply', authorize('MSME'), applyLoan);

// Bank Officer Routes
router.get('/bank/applications', authorize('BANK_OFFICER'), getApplications);
router.get('/bank/application/:id', authorize('BANK_OFFICER'), getApplicationDetail);
router.patch('/bank/loans/:id/status', authorize('BANK_OFFICER'), updateLoanStatus);

module.exports = router;
