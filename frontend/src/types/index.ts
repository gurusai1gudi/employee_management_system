export interface User {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  salary: number;
  joiningDate: string;
  status: 'Active' | 'Inactive' | 'On Leave';
  role: 'Super Admin' | 'HR Manager' | 'Employee';
  reportingManager: User | null;
  profileImage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    employeeId: string;
  };
}

export interface EmployeeResponse {
  success: boolean;
  employees: User[];
  count: number;
  total: number;
  page: number;
  pages: number;
}

export interface SingleEmployeeResponse {
  success: boolean;
  employee: User;
}

export interface TreeEmployee {
  _id: string;
  name: string;
  employeeId: string;
  email: string;
  department: string;
  designation: string;
  role: string;
  reportingManager: TreeEmployee | null;
  children: TreeEmployee[];
}

export interface TreeResponse {
  success: boolean;
  tree: TreeEmployee[];
}

export interface DepartmentCount {
  _id: string;
  count: number;
}

export interface DepartmentCountResponse {
  success: boolean;
  departmentCounts: DepartmentCount[];
}
