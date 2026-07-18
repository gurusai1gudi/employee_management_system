const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/organization/tree
// @desc    Get organizational hierarchy tree
// @access  Private (Super Admin, HR Manager)
router.get('/tree', protect, authorize('Super Admin', 'HR Manager'), async (req, res) => {
  try {
    // Get all employees who are not deleted
    const employees = await User.find({ isDeleted: false })
      .select('_id name employeeId email department designation role reportingManager')
      .lean();

    // Build tree structure
    const employeeMap = {};
    const tree = [];

    // Create map of employees
    employees.forEach(emp => {
      employeeMap[emp._id.toString()] = { ...emp, children: [] };
    });

    // Build hierarchy
    employees.forEach(emp => {
      if (emp.reportingManager) {
        const managerId = emp.reportingManager.toString();
        if (employeeMap[managerId]) {
          employeeMap[managerId].children.push(employeeMap[emp._id.toString()]);
        }
      } else {
        // Top level employees (no manager)
        tree.push(employeeMap[emp._id.toString()]);
      }
    });

    res.json({
      success: true,
      tree
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   GET /api/organization/department-count
// @desc    Get employee count by department
// @access  Private
router.get('/department-count', protect, async (req, res) => {
  try {
    const departmentCounts = await User.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      departmentCounts
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   GET /api/organization/role-count
// @desc    Get employee count by role
// @access  Private (Super Admin, HR Manager)
router.get('/role-count', protect, authorize('Super Admin', 'HR Manager'), async (req, res) => {
  try {
    const roleCounts = await User.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      roleCounts
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

module.exports = router;
