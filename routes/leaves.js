const express = require('express');
const Leave = require('../models/Leave');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// POST /api/leaves - Employee applies for leave
router.post('/', restrictTo('employee'), async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;

    if (!leaveType || !startDate || !endDate || !reason) {
      return res.status(400).json({ message: 'Please provide all required fields' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end < start) {
      return res.status(400).json({ message: 'End date must be after start date' });
    }

    const leave = await Leave.create({
      employee: req.user._id,
      leaveType,
      startDate: start,
      endDate: end,
      reason
    });

    await leave.populate('employee', 'name email department');

    res.status(201).json({
      message: 'Leave application submitted successfully',
      leave
    });
  } catch (err) {
    console.error('Apply leave error:', err);
    res.status(500).json({ message: 'Error submitting leave application', error: err.message });
  }
});

// GET /api/leaves - Employee gets their own leaves; Employer gets all leaves
router.get('/', async (req, res) => {
  try {
    let query;
    
    if (req.user.role === 'employee') {
      query = Leave.find({ employee: req.user._id });
    } else {
      query = Leave.find({}).populate('employee', 'name email department');
    }

    const leaves = await query
      .populate('reviewedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({ leaves, count: leaves.length });
  } catch (err) {
    console.error('Get leaves error:', err);
    res.status(500).json({ message: 'Error fetching leaves', error: err.message });
  }
});

// GET /api/leaves/:id - Get specific leave
router.get('/:id', async (req, res) => {
  try {
    const leave = await Leave.findById(req.params.id)
      .populate('employee', 'name email department')
      .populate('reviewedBy', 'name email');

    if (!leave) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    // Employees can only see their own leaves
    if (req.user.role === 'employee' && leave.employee._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view this leave' });
    }

    res.json({ leave });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching leave', error: err.message });
  }
});

// PATCH /api/leaves/:id/review - Employer approves or rejects leave
router.patch('/:id/review', restrictTo('employer'), async (req, res) => {
  try {
    const { status, reviewNote } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Approved or Rejected' });
    }

    const leave = await Leave.findById(req.params.id);

    if (!leave) {
      return res.status(404).json({ message: 'Leave application not found' });
    }

    if (leave.status !== 'Pending') {
      return res.status(400).json({ message: 'Only pending leaves can be reviewed' });
    }

    leave.status = status;
    leave.reviewedBy = req.user._id;
    leave.reviewedAt = new Date();
    leave.reviewNote = reviewNote || '';

    await leave.save();
    await leave.populate('employee', 'name email department');
    await leave.populate('reviewedBy', 'name email');

    res.json({
      message: `Leave application ${status.toLowerCase()} successfully`,
      leave
    });
  } catch (err) {
    console.error('Review leave error:', err);
    res.status(500).json({ message: 'Error reviewing leave', error: err.message });
  }
});

// GET /api/leaves/stats/summary - Get stats (employer only)
router.get('/stats/summary', restrictTo('employer'), async (req, res) => {
  try {
    const total = await Leave.countDocuments();
    const pending = await Leave.countDocuments({ status: 'Pending' });
    const approved = await Leave.countDocuments({ status: 'Approved' });
    const rejected = await Leave.countDocuments({ status: 'Rejected' });

    res.json({ stats: { total, pending, approved, rejected } });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching stats', error: err.message });
  }
});

module.exports = router;
