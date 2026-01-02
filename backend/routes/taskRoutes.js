const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const {
    getTasks, getTaskById, createTask, updateTask, deleteTask,
    assignTask, respondToTask, getSuggestions
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/authMiddleware');

const fs = require('fs');

// Configure Multer
const storage = multer.diskStorage({
    destination(req, file, cb) {
        const uploadPath = path.join(__dirname, '../uploads');
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename(req, file, cb) {
        cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const checkFileType = (file, cb) => {
    const filetypes = /pdf/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb('PDFs Only!');
    }
};

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileType(file, cb);
    }
});

// Routes
router.route('/')
    .get(protect, getTasks)
    .post(protect, authorize('superadmin', 'coordinator'), upload.single('pdfFile'), createTask);

router.route('/:id')
    .get(protect, getTaskById)
    .put(protect, authorize('superadmin', 'coordinator'), upload.single('pdfFile'), updateTask)
    .delete(protect, authorize('superadmin', 'coordinator'), deleteTask);

router.post('/:id/assign', protect, authorize('superadmin', 'coordinator'), assignTask);
router.put('/:id/respond', protect, authorize('auditor'), respondToTask);
router.get('/:id/suggestions', protect, authorize('superadmin', 'coordinator'), getSuggestions);

module.exports = router;
