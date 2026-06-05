const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { getDashboard, createProfile, uploadData, simulateScore } = require('../controllers/msmeController');
const { protect, authorize } = require('../middleware/auth');

// Multer storage configuration
const uploadDir = path.join(__dirname, '../temp_uploads');
if (!require('fs').existsSync(uploadDir)){
  require('fs').mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'), false);
    }
  }
});

router.use(protect);

router.get('/dashboard', authorize('MSME'), getDashboard);
router.post('/profile', authorize('MSME'), createProfile);
router.post('/upload', authorize('MSME'), upload.single('file'), uploadData);
router.post('/simulate', authorize('MSME'), simulateScore);

module.exports = router;
