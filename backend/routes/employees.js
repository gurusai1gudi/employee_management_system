const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, authorize, canAccessEmployee } = require('../middleware/auth');
const { employeeValidation, updateEmployeeValidation, validate } = require('../middleware/validation');

// @route   GET /api/employees
// @desc    Get all employees with search, filter, and pagination
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { 
      search, 
      department, 
      role, 
      status, 
      sortBy = 'joiningDate', 
      sortOrder = 'desc',
      page = 1,
      limit = 10 
    } = req.query;

    // Build query
    let query = { isDeleted: false };

    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by department
    if (department) {
      query.department = department;
    }

    // Filter by role
    if (role) {
      query.role = role;
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Role-based filtering
    if (req.user.role === 'Employee') {
      query._id = req.user._id;
    } else if (req.user.role === 'HR Manager') {
      query.role = { $ne: 'Super Admin' };
    }

    // Sort
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const employees = await User.find(query)
      .populate('reportingManager', 'name employeeId email')
      .sort(sort)
      .skip(skip)
      .limit(limitNum);

    const total = await User.countDocuments(query);

    res.json({
      success: true,
      count: employees.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      employees
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   GET /api/employees/:id
// @desc    Get single employee
// @access  Private
router.get('/:id', protect, canAccessEmployee, async (req, res) => {
  try {
    const employee = await User.findById(req.params.id)
      .populate('reportingManager', 'name employeeId email');

    if (!employee || employee.isDeleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employee not found' 
      });
    }

    res.json({ 
      success: true, 
      employee 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   POST /api/employees
// @desc    Create new employee
// @access  Private (Super Admin, HR Manager)
router.post('/', protect, authorize('Super Admin', 'HR Manager'), employeeValidation, validate, async (req, res) => {
  try {
    const { reportingManager, role, ...employeeData } = req.body;

    // HR Manager cannot create Super Admin
    if (req.user.role === 'HR Manager' && role === 'Super Admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'HR Manager cannot create Super Admin' 
      });
    }

    // Check if reporting manager exists and is valid
    if (reportingManager) {
      const manager = await User.findById(reportingManager);
      if (!manager || manager.isDeleted) {
        return res.status(400).json({ 
          success: false, 
          message: 'Reporting manager not found' 
        });
      }
    }

    // Prevent circular reporting
    if (reportingManager) {
      const manager = await User.findById(reportingManager);
      if (manager && manager.reportingManager) {
        // Check if the new employee is already a manager of the reporting manager
        let currentManager = manager.reportingManager;
        while (currentManager) {
          if (currentManager.toString() === reportingManager.toString()) {
            return res.status(400).json({ 
              success: false, 
              message: 'Circular reporting relationship detected' 
            });
          }
          const nextManager = await User.findById(currentManager);
          currentManager = nextManager ? nextManager.reportingManager : null;
        }
      }
    }

    const employee = await User.create({
      ...employeeData,
      reportingManager: reportingManager || null,
      role: role || 'Employee'
    });

    res.status(201).json({ 
      success: true, 
      employee 
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ 
        success: false, 
        message: 'Employee ID or email already exists' 
      });
    }
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   PUT /api/employees/:id
// @desc    Update employee
// @access  Private
router.put('/:id', protect, canAccessEmployee, updateEmployeeValidation, validate, async (req, res) => {
  try {
    let employee = await User.findById(req.params.id);

    if (!employee || employee.isDeleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employee not found' 
      });
    }

    const { role, reportingManager, ...updateData } = req.body;

    // Role-based restrictions
    if (req.user.role === 'Employee') {
      // Employees can only update limited fields
      const allowedFields = ['phone', 'profileImage'];
      const updates = {};
      allowedFields.forEach(field => {
        if (updateData[field] !== undefined) {
          updates[field] = updateData[field];
        }
      });
      employee = await User.findByIdAndUpdate(
        req.params.id,
        updates,
        { new: true, runValidators: true }
      );
    } else if (req.user.role === 'HR Manager') {
      // HR Manager cannot change role to Super Admin
      if (role === 'Super Admin') {
        return res.status(403).json({ 
          success: false, 
          message: 'HR Manager cannot assign Super Admin role' 
        });
      }

      // HR Manager cannot modify Super Admin
      if (employee.role === 'Super Admin') {
        return res.status(403).json({ 
          success: false, 
          message: 'HR Manager cannot modify Super Admin' 
        });
      }

      // Check reporting manager
      if (reportingManager) {
        const manager = await User.findById(reportingManager);
        if (!manager || manager.isDeleted) {
          return res.status(400).json({ 
            success: false, 
            message: 'Reporting manager not found' 
          });
        }
      }

      employee = await User.findByIdAndUpdate(
        req.params.id,
        { ...updateData, reportingManager: reportingManager || employee.reportingManager, role: role || employee.role },
        { new: true, runValidators: true }
      );
    } else {
      // Super Admin can update everything
      if (reportingManager) {
        const manager = await User.findById(reportingManager);
        if (!manager || manager.isDeleted) {
          return res.status(400).json({ 
            success: false, 
            message: 'Reporting manager not found' 
          });
        }
      }

      employee = await User.findByIdAndUpdate(
        req.params.id,
        { ...updateData, reportingManager: reportingManager || employee.reportingManager, role: role || employee.role },
        { new: true, runValidators: true }
      );
    }

    res.json({ 
      success: true, 
      employee 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   DELETE /api/employees/:id
// @desc    Delete employee (soft delete)
// @access  Private (Super Admin only)
router.delete('/:id', protect, authorize('Super Admin'), async (req, res) => {
  try {
    const employee = await User.findById(req.params.id);

    if (!employee || employee.isDeleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employee not found' 
      });
    }

    // Cannot delete yourself
    if (employee._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ 
        success: false, 
        message: 'Cannot delete your own account' 
      });
    }

    // Soft delete
    employee.isDeleted = true;
    employee.deletedAt = new Date();
    await employee.save();

    // Update employees who report to this employee
    await User.updateMany(
      { reportingManager: req.params.id },
      { reportingManager: null }
    );

    res.json({ 
      success: true, 
      message: 'Employee deleted successfully' 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   GET /api/employees/:id/reportees
// @desc    Get direct reports of an employee
// @access  Private
router.get('/:id/reportees', protect, canAccessEmployee, async (req, res) => {
  try {
    const reportees = await User.find({ 
      reportingManager: req.params.id,
      isDeleted: false 
    }).populate('reportingManager', 'name employeeId email');

    res.json({ 
      success: true, 
      count: reportees.length,
      reportees 
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      message: 'Server error', 
      error: error.message 
    });
  }
});

// @route   PATCH /api/employees/:id/manager
// @desc    Update reporting manager
// @access  Private (Super Admin, HR Manager)
router.patch('/:id/manager', protect, authorize('Super Admin', 'HR Manager'), async (req, res) => {
  try {
    const { reportingManager } = req.body;
    const employee = await User.findById(req.params.id);

    if (!employee || employee.isDeleted) {
      return res.status(404).json({ 
        success: false, 
        message: 'Employee not found' 
      });
    }

    // HR Manager cannot modify Super Admin
    if (req.user.role === 'HR Manager' && employee.role === 'Super Admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'HR Manager cannot modify Super Admin' 
      });
    }

    // Check if reporting manager exists
    if (reportingManager) {
      const manager = await User.findById(reportingManager);
      if (!manager || manager.isDeleted) {
        return res.status(400).json({ 
          success: false, 
          message: 'Reporting manager not found' 
        });
      }

      // Prevent circular reporting
      if (reportingManager.toString() === employee._id.toString()) {
        return res.status(400).json({ 
          success: false, 
          message: 'Cannot be your own manager' 
        });
      }

      // Check for circular reporting in the chain
      let currentManager = manager;
      while (currentManager.reportingManager) {
        if (currentManager.reportingManager.toString() === employee._id.toString()) {
          return res.status(400).json({ 
            success: false, 
            message: 'Circular reporting relationship detected' 
          });
        }
        currentManager = await User.findById(currentManager.reportingManager);
      }
    }

    employee.reportingManager = reportingManager || null;
    await employee.save();

    res.json({ 
      success: true, 
      employee 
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
