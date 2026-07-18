const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Not authorized to access this route' 
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key_change_this_in_production');
    
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({ 
        success: false, 
        message: 'User not found' 
      });
    }

    if (req.user.isDeleted) {
      return res.status(401).json({ 
        success: false, 
        message: 'User account has been deleted' 
      });
    }

    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Not authorized to access this route' 
    });
  }
};

// Role-based access control
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `User role ${req.user.role} is not authorized to access this route` 
      });
    }
    next();
  };
};

// Check if user can access specific employee data
exports.canAccessEmployee = (req, res, next) => {
  const { id } = req.params;
  const userRole = req.user.role;
  const userId = req.user._id.toString();

  // Super Admin can access all employees
  if (userRole === 'Super Admin') {
    return next();
  }

  // HR Manager can access all employees except Super Admin
  if (userRole === 'HR Manager') {
    User.findById(id).then(employee => {
      if (employee && employee.role === 'Super Admin') {
        return res.status(403).json({ 
          success: false, 
          message: 'HR Manager cannot access Super Admin data' 
        });
      }
      next();
    }).catch(() => next());
  }

  // Employee can only access their own data
  if (userRole === 'Employee') {
    if (id !== userId) {
      return res.status(403).json({ 
        success: false, 
        message: 'Employee can only access their own data' 
      });
    }
  }

  next();
};
