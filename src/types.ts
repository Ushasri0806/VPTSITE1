export interface User {
  emp_id: string;
  name: string;
  email: string;
  role: "Admin" | "Employee";
  status: "Active" | "Inactive";
  department: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface RequestComment {
  comment_id: string;
  author_name: string;
  author_email: string;
  author_role: "Admin" | "Employee";
  content: string;
  timestamp: string;
}

export interface RequestTimelineItem {
  status: string;
  updated_by: string;
  timestamp: string;
  notes?: string;
}

export interface RequestItem {
  request_id: string;
  employee_id: string;
  employee_name: string;
  employee_email: string;
  department: string;
  category: string;
  subject: string;
  description: string;
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "Pending" | "Assigned" | "In Progress" | "Approved" | "Rejected" | "Completed" | "Returned for Changes";
  created_date: string;
  updated_date: string;
  remarks?: string;
  attachment?: string;
  timeline: RequestTimelineItem[];
  comments: RequestComment[];
}

export interface Category {
  category_id: string;
  category_name: string;
  category_code?: string;
  description?: string;
  status: "Active" | "Inactive";
}

export interface AuditLog {
  log_id: string;
  employee_id: string;
  action: string;
  performed_by: string;
  timestamp: string;
  ip_address: string;
  browser: string;
}

export interface UserSession {
  session_id: string;
  employee_id: string;
  employee_name: string;
  employee_email: string;
  role: string;
  login_time: string;
  logout_time?: string;
  device: string;
  ip: string;
  browser: string;
  status: "Active" | "Logged Out" | "Terminated";
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  totalRequests: number;
  openRequests: number;
  pendingRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  completedRequests: number;
  todayRequests: number;
  monthlyRequests: number;
}
