// Mọi đường dẫn để ở một chỗ
export const ROUTES = {
  login: '/web/index.php/auth/login',
  dashboard: '/web/index.php/dashboard/index',
  pimList: '/web/index.php/pim/viewEmployeeList',
  addEmployee: '/web/index.php/pim/addEmployee',
  employeeDetails: (empNumber: number) => `/web/index.php/pim/viewPersonalDetails/empNumber/${empNumber}`,
  adminUsers: '/web/index.php/admin/viewSystemUsers',
  applyLeave: '/web/index.php/leave/applyLeave',
  myLeave: '/web/index.php/leave/viewMyLeaveList',
  leaveList: '/web/index.php/leave/viewLeaveList',
  assignLeave: '/web/index.php/leave/assignLeave',
  entitlements: '/web/index.php/leave/addLeaveEntitlement',
  candidates: '/web/index.php/recruitment/viewCandidates',
  addCandidate: '/web/index.php/recruitment/addCandidate',
  claims: '/web/index.php/claim/viewAssignClaim',
  submitClaim: '/web/index.php/claim/submitClaim',
  directory: '/web/index.php/directory/viewDirectory',
} as const;

export const API = '/web/index.php/api/v2';
