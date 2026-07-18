const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

require('dotenv').config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/employee_management_system');
    console.log('MongoDB Connected');

    // Clear existing data
    await User.deleteMany({});
    console.log('Cleared existing data');

    // Create users
    const users = [
      {
        employeeId: 'EMP001',
        name: 'John Smith',
        email: 'admin@ems.com',
        password: 'admin123',
        phone: '9876543210',
        department: 'Engineering',
        designation: 'Chief Technology Officer',
        salary: 150000,
        joiningDate: '2020-01-15',
        status: 'Active',
        role: 'Super Admin',
        reportingManager: null
      },
      {
        employeeId: 'EMP002',
        name: 'Sarah Johnson',
        email: 'hr@ems.com',
        password: 'hr1234',
        phone: '9876543211',
        department: 'HR',
        designation: 'HR Manager',
        salary: 80000,
        joiningDate: '2020-03-01',
        status: 'Active',
        role: 'HR Manager',
        reportingManager: null
      },
      {
        employeeId: 'EMP003',
        name: 'Mike Wilson',
        email: 'emp@ems.com',
        password: 'emp1234',
        phone: '9876543212',
        department: 'Engineering',
        designation: 'Senior Developer',
        salary: 75000,
        joiningDate: '2021-06-15',
        status: 'Active',
        role: 'Employee',
        reportingManager: null
      },
      {
        employeeId: 'EMP004',
        name: 'Emily Brown',
        email: 'emily@ems.com',
        password: 'emily123',
        phone: '9876543213',
        department: 'Marketing',
        designation: 'Marketing Lead',
        salary: 70000,
        joiningDate: '2021-08-01',
        status: 'Active',
        role: 'HR Manager',
        reportingManager: null
      },
      {
        employeeId: 'EMP005',
        name: 'David Lee',
        email: 'david@ems.com',
        password: 'david123',
        phone: '9876543214',
        department: 'Engineering',
        designation: 'Junior Developer',
        salary: 55000,
        joiningDate: '2022-02-15',
        status: 'Active',
        role: 'Employee',
        reportingManager: null
      },
      {
        employeeId: 'EMP006',
        name: 'Lisa Chen',
        email: 'lisa@ems.com',
        password: 'lisa123',
        phone: '9876543215',
        department: 'Finance',
        designation: 'Financial Analyst',
        salary: 60000,
        joiningDate: '2022-04-01',
        status: 'Active',
        role: 'Employee',
        reportingManager: null
      },
      {
        employeeId: 'EMP007',
        name: 'James Taylor',
        email: 'james@ems.com',
        password: 'james123',
        phone: '9876543216',
        department: 'Sales',
        designation: 'Sales Representative',
        salary: 50000,
        joiningDate: '2022-06-15',
        status: 'Active',
        role: 'Employee',
        reportingManager: null
      },
      {
        employeeId: 'EMP008',
        name: 'Anna Martinez',
        email: 'anna@ems.com',
        password: 'anna123',
        phone: '9876543217',
        department: 'IT',
        designation: 'System Administrator',
        salary: 65000,
        joiningDate: '2022-09-01',
        status: 'Active',
        role: 'Employee',
        reportingManager: null
      },
      {
        employeeId: 'EMP009',
        name: 'Robert Kim',
        email: 'robert@ems.com',
        password: 'robert123',
        phone: '9876543218',
        department: 'Operations',
        designation: 'Operations Manager',
        salary: 72000,
        joiningDate: '2021-11-15',
        status: 'Active',
        role: 'HR Manager',
        reportingManager: null
      },
      {
        employeeId: 'EMP010',
        name: 'Jennifer White',
        email: 'jennifer@ems.com',
        password: 'jennifer123',
        phone: '9876543219',
        department: 'Engineering',
        designation: 'QA Engineer',
        salary: 58000,
        joiningDate: '2023-01-15',
        status: 'Active',
        role: 'Employee',
        reportingManager: null
      }
    ];

    // Insert users
    for (const userData of users) {
  const user = new User(userData);
  await user.save();
}

console.log("Seeded users successfully");

    // Set up reporting hierarchy
    const john = await User.findOne({ email: 'admin@ems.com' });
    const sarah = await User.findOne({ email: 'hr@ems.com' });
    const mike = await User.findOne({ email: 'emp@ems.com' });
    const emily = await User.findOne({ email: 'emily@ems.com' });
    const david = await User.findOne({ email: 'david@ems.com' });
    const lisa = await User.findOne({ email: 'lisa@ems.com' });
    const james = await User.findOne({ email: 'james@ems.com' });
    const anna = await User.findOne({ email: 'anna@ems.com' });
    const robert = await User.findOne({ email: 'robert@ems.com' });
    const jennifer = await User.findOne({ email: 'jennifer@ems.com' });

    // Set reporting managers
    await User.findByIdAndUpdate(mike._id, { reportingManager: john._id });
    await User.findByIdAndUpdate(david._id, { reportingManager: mike._id });
    await User.findByIdAndUpdate(jennifer._id, { reportingManager: mike._id });
    await User.findByIdAndUpdate(lisa._id, { reportingManager: sarah._id });
    await User.findByIdAndUpdate(james._id, { reportingManager: emily._id });
    await User.findByIdAndUpdate(anna._id, { reportingManager: john._id });
    await User.findByIdAndUpdate(robert._id, { reportingManager: john._id });

    console.log('Set up reporting hierarchy');

    console.log('\n=== Seed Data Created Successfully ===');
    console.log('\nDemo Credentials:');
    console.log('Super Admin: admin@ems.com / admin123');
    console.log('HR Manager: hr@ems.com / hr1234');
    console.log('Employee: emp@ems.com / emp1234');
    console.log('\nAdditional test accounts:');
    console.log('emily@ems.com / emily123 (HR Manager - Marketing)');
    console.log('robert@ems.com / robert123 (HR Manager - Operations)');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
