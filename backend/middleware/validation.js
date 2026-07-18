const { body, validationResult } = require('express-validator');

// Validation middleware
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      errors: errors.array() 
    });
  }
  next();
};

// Login validation
exports.loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

// Employee validation
exports.employeeValidation = [
  body('employeeId').trim().notEmpty().withMessage('Employee ID is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
  body('department').isIn(['Engineering', 'HR', 'Finance', 'Marketing', 'Operations', 'Sales', 'IT'])
    .withMessage('Invalid department'),
  body('designation').trim().notEmpty().withMessage('Designation is required'),
  body('salary').isNumeric().withMessage('Salary must be a number'),
  body('joiningDate').isISO8601().withMessage('Invalid joining date'),
  body('role').optional().isIn(['Super Admin', 'HR Manager', 'Employee'])
    .withMessage('Invalid role'),
  body('status').optional().isIn(['Active', 'Inactive', 'On Leave'])
    .withMessage('Invalid status')
];

// Update employee validation (all fields optional)
exports.updateEmployeeValidation = [
  body('employeeId').optional().trim().notEmpty().withMessage('Employee ID cannot be empty'),
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('email').optional().isEmail().withMessage('Please provide a valid email'),
  body('phone').optional().matches(/^[0-9]{10}$/).withMessage('Phone must be 10 digits'),
  body('department').optional().isIn(['Engineering', 'HR', 'Finance', 'Marketing', 'Operations', 'Sales', 'IT'])
    .withMessage('Invalid department'),
  body('designation').optional().trim().notEmpty().withMessage('Designation cannot be empty'),
  body('salary').optional().isNumeric().withMessage('Salary must be a number'),
  body('joiningDate').optional().isISO8601().withMessage('Invalid joining date'),
  body('role').optional().isIn(['Super Admin', 'HR Manager', 'Employee'])
    .withMessage('Invalid role'),
  body('status').optional().isIn(['Active', 'Inactive', 'On Leave'])
    .withMessage('Invalid status')
];
