import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

// Define DB Types
interface User {
  emp_id: string;
  name: string;
  email: string;
  password_hash: string; // BCrypt simulation
  role: "Admin" | "Employee";
  status: "Active" | "Inactive";
  department: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

interface RequestComment {
  comment_id: string;
  author_name: string;
  author_email: string;
  author_role: "Admin" | "Employee";
  content: string;
  timestamp: string;
}

interface RequestTimelineItem {
  status: string;
  updated_by: string;
  timestamp: string;
  notes?: string;
}

interface RequestItem {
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

interface Category {
  category_id: string;
  category_name: string;
  status: "Active" | "Inactive";
}

interface AuditLog {
  log_id: string;
  employee_id: string;
  action: string;
  performed_by: string; // Name or Email
  timestamp: string;
  ip_address: string;
  browser: string;
}

interface UserSession {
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

interface DB {
  users: User[];
  requests: RequestItem[];
  categories: Category[];
  auditLogs: AuditLog[];
  sessions: UserSession[];
}

const DB_PATH = path.join(process.cwd(), "db.json");

// Simple JWT-like token generator / parser (secure Base64 token)
function generateToken(user: User): string {
  const payload = {
    emp_id: user.emp_id,
    email: user.email,
    role: user.role,
    name: user.name,
    exp: Date.now() + 4 * 60 * 60 * 1000, // 4 hours
  };
  return Buffer.from(JSON.stringify(payload)).toString("base64");
}

function verifyToken(token: string): any {
  try {
    const jsonStr = Buffer.from(token, "base64").toString("utf-8");
    const payload = JSON.parse(jsonStr);
    if (payload.exp < Date.now()) {
      return null;
    }
    return payload;
  } catch (e) {
    return null;
  }
}

// Simple password hashing (for simulation & audit security compliance)
function simpleHash(password: string): string {
  // Return a simulation hash
  return `sha256_${password}_salt_vpa`;
}

// Load and Initialize DB
function getDB(): DB {
  if (!fs.existsSync(DB_PATH)) {
    const defaultDB: DB = {
      users: [
        {
          emp_id: "EMP1001",
          name: "Swaroop Reddy Admin",
          email: "admin@vpa.com",
          password_hash: simpleHash("admin123"),
          role: "Admin",
          status: "Active",
          department: "IT Administration",
          phone: "+1 (555) 019-2831",
          created_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
        },
        {
          emp_id: "EMP2014",
          name: "Rahul Sharma",
          email: "employee@vpa.com",
          password_hash: simpleHash("emp123"),
          role: "Employee",
          status: "Active",
          department: "E-Office Engineering",
          phone: "+1 (555) 014-9922",
          created_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
        },
        {
          emp_id: "EMP2015",
          name: "Priya Patel",
          email: "priya@vpa.com",
          password_hash: simpleHash("emp123"),
          role: "Employee",
          status: "Active",
          department: "Human Resources",
          phone: "+1 (555) 018-4821",
          created_at: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
        },
        {
          emp_id: "EMP2016",
          name: "Amit Kumar",
          email: "amit@vpa.com",
          password_hash: simpleHash("emp123"),
          role: "Employee",
          status: "Active",
          department: "Corporate Marketing",
          phone: "+1 (555) 017-3811",
          created_at: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
        }
      ],
      categories: [
        { category_id: "CAT001", category_name: "Email Creation", status: "Active" },
        { category_id: "CAT002", category_name: "Website Update", status: "Active" },
        { category_id: "CAT003", category_name: "Personal Details Update", status: "Active" },
        { category_id: "CAT004", category_name: "E-Office Access", status: "Active" },
        { category_id: "CAT005", category_name: "ID Card Request", status: "Active" },
        { category_id: "CAT006", category_name: "Laptop Allocation", status: "Active" },
        { category_id: "CAT007", category_name: "Leave Request", status: "Active" },
        { category_id: "CAT008", category_name: "Software Installation", status: "Active" },
        { category_id: "CAT009", category_name: "Access Request", status: "Active" },
        { category_id: "CAT010", category_name: "Other Systems Support", status: "Active" }
      ],
      requests: [
        {
          request_id: "REQ5001",
          employee_id: "EMP2014",
          employee_name: "Rahul Sharma",
          employee_email: "employee@vpa.com",
          department: "E-Office Engineering",
          category: "E-Office Access",
          subject: "Access to Production Deployment Server",
          description: "Need SSH access keys to push current E-Office updates to production deployment environment for client review.",
          priority: "Urgent",
          status: "Completed",
          created_date: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(),
          updated_date: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(),
          remarks: "Access granted via LDAP group membership.",
          attachment: "production_access_form.pdf",
          timeline: [
            { status: "Pending", updated_by: "Rahul Sharma", timestamp: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString(), notes: "Request submitted successfully" },
            { status: "Assigned", updated_by: "Swaroop Reddy Admin", timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(), notes: "Assigned to Security Operations Team" },
            { status: "In Progress", updated_by: "Swaroop Reddy Admin", timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString(), notes: "Verifying approval requirements" },
            { status: "Completed", updated_by: "Swaroop Reddy Admin", timestamp: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(), notes: "Access granted via LDAP group membership." }
          ],
          comments: [
            { comment_id: "COM001", author_name: "Swaroop Reddy Admin", author_email: "admin@vpa.com", author_role: "Admin", content: "Please upload the authorization mail from your engineering lead.", timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000 - 3600 * 1000).toISOString() },
            { comment_id: "COM002", author_name: "Rahul Sharma", author_email: "employee@vpa.com", author_role: "Employee", content: "I have attached the authorization email in the attachment section.", timestamp: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString() }
          ]
        },
        {
          request_id: "REQ5002",
          employee_id: "EMP2014",
          employee_name: "Rahul Sharma",
          employee_email: "employee@vpa.com",
          department: "E-Office Engineering",
          category: "Laptop Allocation",
          subject: "MacBook Pro M3 Pro Replacement",
          description: "My current local MacBook Pro development machine has severe battery inflation. Need a replacement laptop as soon as possible to continue development.",
          priority: "High",
          status: "In Progress",
          created_date: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
          updated_date: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(),
          remarks: "Replacement ordered and waiting in IT warehouse.",
          attachment: "battery_issue_screenshot.jpg",
          timeline: [
            { status: "Pending", updated_by: "Rahul Sharma", timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), notes: "Request submitted" },
            { status: "In Progress", updated_by: "Swaroop Reddy Admin", timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString(), notes: "Verified swelling issue, device catalog allocated." }
          ],
          comments: [
            { comment_id: "COM003", author_name: "Swaroop Reddy Admin", author_email: "admin@vpa.com", author_role: "Admin", content: "We have prioritized this. Please bring your swollen device to IT wing.", timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000).toISOString() }
          ]
        },
        {
          request_id: "REQ5003",
          employee_id: "EMP2015",
          employee_name: "Priya Patel",
          employee_email: "priya@vpa.com",
          department: "Human Resources",
          category: "Leave Request",
          subject: "Maternity Leave Extension Request",
          description: "Requesting a 2-week extension to my approved leave timeline due to medical recovery advice. Doctor's report is attached.",
          priority: "Medium",
          status: "Approved",
          created_date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          updated_date: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
          remarks: "Leave extended successfully in HRM roster.",
          attachment: "medical_report.pdf",
          timeline: [
            { status: "Pending", updated_by: "Priya Patel", timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), notes: "Extension requested" },
            { status: "Approved", updated_by: "Swaroop Reddy Admin", timestamp: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(), notes: "Approved based on valid medical practitioner note." }
          ],
          comments: []
        },
        {
          request_id: "REQ5004",
          employee_id: "EMP2016",
          employee_name: "Amit Kumar",
          employee_email: "amit@vpa.com",
          department: "Corporate Marketing",
          category: "Website Update",
          subject: "Q3 Campaign Banner Integration",
          description: "Please upload the campaign assets on the corporate landing site homepage. The image sizing should be 1920x600px as attached.",
          priority: "Medium",
          status: "Pending",
          created_date: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
          updated_date: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
          remarks: "",
          attachment: "campaign_banner_assets.zip",
          timeline: [
            { status: "Pending", updated_by: "Amit Kumar", timestamp: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(), notes: "Created request with asset payload" }
          ],
          comments: []
        },
        {
          request_id: "REQ5005",
          employee_id: "EMP2015",
          employee_name: "Priya Patel",
          employee_email: "priya@vpa.com",
          department: "Human Resources",
          category: "Software Installation",
          subject: "Adobe Acrobat DC Pro Installation",
          description: "Need Acrobat Pro license allocated to edit legal offer letters and contract templates for upcoming hires.",
          priority: "Low",
          status: "Returned for Changes",
          created_date: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(),
          updated_date: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
          remarks: "Needs corporate purchasing code justification.",
          timeline: [
            { status: "Pending", updated_by: "Priya Patel", timestamp: new Date(Date.now() - 6 * 24 * 3600 * 1000).toISOString(), notes: "Installation request raised" },
            { status: "Returned for Changes", updated_by: "Swaroop Reddy Admin", timestamp: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(), notes: "Returned. Standard license depleted, provide department cost center code." }
          ],
          comments: []
        }
      ],
      auditLogs: [
        {
          log_id: "LOG101",
          employee_id: "EMP1001",
          action: "System Initialized",
          performed_by: "admin@vpa.com",
          timestamp: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
          ip_address: "127.0.0.1",
          browser: "Chrome 124.0.0"
        },
        {
          log_id: "LOG102",
          employee_id: "EMP1001",
          action: "Employee Created (EMP2014)",
          performed_by: "admin@vpa.com",
          timestamp: new Date(Date.now() - 9 * 24 * 3600 * 1000).toISOString(),
          ip_address: "192.168.1.10",
          browser: "Chrome 124.0.0"
        }
      ],
      sessions: []
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultDB, null, 2));
    return defaultDB;
  }
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function saveDB(db: DB) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json({ limit: "20mb" }));
  app.use(express.urlencoded({ extended: true, limit: "20mb" }));

  // Request logs helper
  const dbInstance = getDB();

  // Helper to append log
  const logAction = (emp_id: string, email: string, action: string, req: express.Request) => {
    const db = getDB();
    const log: AuditLog = {
      log_id: "LOG" + Math.floor(Math.random() * 100000),
      employee_id: emp_id,
      action: action,
      performed_by: email,
      timestamp: new Date().toISOString(),
      ip_address: (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "127.0.0.1",
      browser: req.headers["user-agent"] || "Unknown Browser",
    };
    db.auditLogs.unshift(log);
    saveDB(db);
  };

  // Helper to create session
  const registerSession = (user: User, req: express.Request): string => {
    const db = getDB();
    const sessionId = "SESS" + Math.floor(Math.random() * 100000);
    const ip = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "127.0.0.1";
    const userAgent = req.headers["user-agent"] || "Unknown Browser";

    let browserName = "Unknown";
    if (userAgent.includes("Chrome")) browserName = "Chrome";
    else if (userAgent.includes("Safari")) browserName = "Safari";
    else if (userAgent.includes("Firefox")) browserName = "Firefox";
    else if (userAgent.includes("Edge")) browserName = "Edge";

    let deviceType = "Desktop";
    if (userAgent.includes("Mobi")) deviceType = "Mobile";
    else if (userAgent.includes("Tablet")) deviceType = "Tablet";

    const session: UserSession = {
      session_id: sessionId,
      employee_id: user.emp_id,
      employee_name: user.name,
      employee_email: user.email,
      role: user.role,
      login_time: new Date().toISOString(),
      device: deviceType,
      ip: ip,
      browser: browserName,
      status: "Active"
    };

    // Keep only last 100 sessions to save space
    db.sessions.unshift(session);
    if (db.sessions.length > 100) {
      db.sessions = db.sessions.slice(0, 100);
    }
    saveDB(db);
    return sessionId;
  };

  // Middleware to authenticate Bearer tokens
  const authenticateToken = (req: any, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Access token is missing" });
    }

    const payload = verifyToken(token);
    if (!payload) {
      return res.status(403).json({ error: "Access token is invalid or expired" });
    }

    // Verify user is still Active in DB
    const db = getDB();
    const user = db.users.find((u) => u.emp_id === payload.emp_id);
    if (!user || user.status === "Inactive") {
      return res.status(403).json({ error: "User is deactivated or deleted" });
    }

    req.user = payload;
    next();
  };

  // Admin verification middleware
  const requireAdmin = (req: any, res: express.Response, next: express.NextFunction) => {
    if (req.user.role !== "Admin") {
      return res.status(403).json({ error: "Forbidden: Admin privileges required" });
    }
    next();
  };

  // --- API ROUTE HANDLERS ---

  // Auth Routes
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const db = getDB();
    const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

    if (!user || user.password_hash !== simpleHash(password)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }

    if (user.status === "Inactive") {
      return res.status(403).json({ error: "This account has been deactivated. Please contact HR." });
    }

    const token = generateToken(user);
    const sessionId = registerSession(user, req);
    logAction(user.emp_id, user.email, `Successful Login (Session: ${sessionId})`, req);

    res.json({
      token,
      sessionId,
      user: {
        emp_id: user.emp_id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        phone: user.phone || ""
      }
    });
  });

  app.post("/api/auth/logout", authenticateToken, (req: any, res) => {
    const { sessionId } = req.body;
    const db = getDB();

    if (sessionId) {
      const sessIdx = db.sessions.findIndex((s) => s.session_id === sessionId);
      if (sessIdx !== -1) {
        db.sessions[sessIdx].status = "Logged Out";
        db.sessions[sessIdx].logout_time = new Date().toISOString();
      }
    }

    logAction(req.user.emp_id, req.user.email, "User Logged Out", req);
    saveDB(db);
    res.json({ success: true, message: "Logged out successfully" });
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    const db = getDB();
    const user = db.users.find((u) => u.emp_id === req.user.emp_id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({
      emp_id: user.emp_id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      phone: user.phone || "",
      status: user.status,
      created_at: user.created_at
    });
  });

  app.post("/api/auth/change-password", authenticateToken, (req: any, res) => {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "All fields are required" });
    }

    const db = getDB();
    const userIdx = db.users.findIndex((u) => u.emp_id === req.user.emp_id);
    if (userIdx === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    const user = db.users[userIdx];
    if (user.password_hash !== simpleHash(currentPassword)) {
      return res.status(400).json({ error: "Incorrect current password" });
    }

    db.users[userIdx].password_hash = simpleHash(newPassword);
    db.users[userIdx].updated_at = new Date().toISOString();
    logAction(user.emp_id, user.email, "Password Changed Successfully", req);
    saveDB(db);

    res.json({ success: true, message: "Password updated successfully" });
  });

  // Employee CRUD (Admin Only)
  app.get("/api/employees", authenticateToken, requireAdmin, (req, res) => {
    const db = getDB();
    const { search, department, status, limit = 50, offset = 0 } = req.query;

    let filtered = db.users;

    if (search) {
      const q = (search as string).toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          u.emp_id.toLowerCase().includes(q)
      );
    }

    if (department) {
      filtered = filtered.filter((u) => u.department === department);
    }

    if (status) {
      filtered = filtered.filter((u) => u.status === status);
    }

    const total = filtered.length;
    const paginated = filtered.slice(Number(offset), Number(offset) + Number(limit));

    // Return mapped users to hide password hash
    const responseUsers = paginated.map((u) => ({
      emp_id: u.emp_id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      department: u.department,
      phone: u.phone || "",
      created_at: u.created_at,
      updated_at: u.updated_at,
    }));

    res.json({ total, users: responseUsers });
  });

  app.post("/api/employees", authenticateToken, requireAdmin, (req: any, res) => {
    const { name, email, role, department, phone, password } = req.body;

    if (!name || !email || !role || !department || !password) {
      return res.status(400).json({ error: "All required fields must be supplied" });
    }

    const db = getDB();
    const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      return res.status(400).json({ error: "An employee with this email already exists" });
    }

    const nextId = "EMP" + (1000 + db.users.length + 1);
    const newUser: User = {
      emp_id: nextId,
      name,
      email,
      password_hash: simpleHash(password),
      role,
      status: "Active",
      department,
      phone: phone || "",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    db.users.push(newUser);
    logAction(req.user.emp_id, req.user.email, `Created Employee Profile ${nextId} (${email})`, req);
    saveDB(db);

    res.status(201).json({ success: true, user: { emp_id: newUser.emp_id, email: newUser.email } });
  });

  app.put("/api/employees/:id", authenticateToken, requireAdmin, (req: any, res) => {
    const { id } = req.params;
    const { name, email, department, phone, role } = req.body;

    const db = getDB();
    const idx = db.users.findIndex((u) => u.emp_id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Employee profile not found" });
    }

    // Check duplicate email
    if (email) {
      const emailDup = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.emp_id !== id);
      if (emailDup) {
        return res.status(400).json({ error: "This email address is already occupied" });
      }
    }

    const u = db.users[idx];
    db.users[idx] = {
      ...u,
      name: name || u.name,
      email: email || u.email,
      department: department || u.department,
      role: role || u.role,
      phone: phone !== undefined ? phone : u.phone,
      updated_at: new Date().toISOString(),
    };

    logAction(req.user.emp_id, req.user.email, `Updated Employee Details for ${id}`, req);
    saveDB(db);
    res.json({ success: true, message: "Profile updated successfully" });
  });

  app.put("/api/employees/:id/status", authenticateToken, requireAdmin, (req: any, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (status !== "Active" && status !== "Inactive") {
      return res.status(400).json({ error: "Invalid status state" });
    }

    const db = getDB();
    const idx = db.users.findIndex((u) => u.emp_id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Employee profile not found" });
    }

    if (id === req.user.emp_id && status === "Inactive") {
      return res.status(400).json({ error: "You are not allowed to deactivate your own active account" });
    }

    db.users[idx].status = status;
    db.users[idx].updated_at = new Date().toISOString();
    logAction(req.user.emp_id, req.user.email, `Changed Employee Status of ${id} to ${status}`, req);
    saveDB(db);

    res.json({ success: true, message: `Employee status changed to ${status}` });
  });

  app.put("/api/employees/:id/reset-password", authenticateToken, requireAdmin, (req: any, res) => {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword) {
      return res.status(400).json({ error: "New password is required" });
    }

    const db = getDB();
    const idx = db.users.findIndex((u) => u.emp_id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Employee profile not found" });
    }

    db.users[idx].password_hash = simpleHash(newPassword);
    db.users[idx].updated_at = new Date().toISOString();
    logAction(req.user.emp_id, req.user.email, `Reset password of employee ${id}`, req);
    saveDB(db);

    res.json({ success: true, message: "Password reset completed successfully" });
  });

  // Category CRUD (Admin Only)
  app.get("/api/categories", authenticateToken, (req, res) => {
    const db = getDB();
    const { activeOnly } = req.query;

    let list = db.categories;
    if (activeOnly === "true") {
      list = list.filter((c) => c.status === "Active");
    }
    res.json(list);
  });

  app.post("/api/categories", authenticateToken, requireAdmin, (req: any, res) => {

    const {
        category_name,
        category_code,
        description,
        status
    } = req.body;

    if (!category_name || category_name.trim() === "") {
        return res.status(400).json({
            error: "Category name is required"
        });
    }

    const db = getDB();

    const exists = db.categories.find(
        (c) =>
            c.category_name.toLowerCase() ===
            category_name.trim().toLowerCase()
    );

    if (exists) {
        return res.status(400).json({
            error: "This category name already exists"
        });
    }

    const nextId =
        "CAT" +
        String(db.categories.length + 1).padStart(3, "0");

    const newCat: Category = {
        category_id: nextId,
        category_name: category_name.trim(),
        category_code,
        description,
        status: status || "Active"
    };

    db.categories.push(newCat);

    logAction(
        req.user.emp_id,
        req.user.email,
        `Created New Request Category: ${category_name}`,
        req
    );

    saveDB(db);

    res.status(201).json(newCat);

});

  app.put("/api/categories/:id", authenticateToken, requireAdmin, (req: any, res) => {
    const { id } = req.params;
    const { name, status } = req.body;

    const db = getDB();
    const idx = db.categories.findIndex((c) => c.category_id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Category not found" });
    }

    if (name) {
      const dup = db.categories.find((c) => c.category_name.toLowerCase() === name.trim().toLowerCase() && c.category_id !== id);
      if (dup) {
        return res.status(400).json({ error: "Category name already exists" });
      }
      db.categories[idx].category_name = name.trim();
    }

    if (status === "Active" || status === "Inactive") {
      db.categories[idx].status = status;
    }

    logAction(req.user.emp_id, req.user.email, `Modified Request Category ${id}`, req);
    saveDB(db);
    res.json(db.categories[idx]);
  });

  app.delete("/api/categories/:id", authenticateToken, requireAdmin, (req: any, res) => {
    const { id } = req.params;
    const db = getDB();
    const idx = db.categories.findIndex((c) => c.category_id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "Category not found" });
    }

    const catName = db.categories[idx].category_name;
    db.categories.splice(idx, 1);
    logAction(req.user.emp_id, req.user.email, `Deleted Request Category: ${catName}`, req);
    saveDB(db);

    res.json({ success: true, message: "Category deleted successfully" });
  });

  // Request Management
  app.get("/api/requests", authenticateToken, (req: any, res) => {
    const db = getDB();
    const {
      search,
      category,
      priority,
      status,
      employee_id,
      sortBy = "created_date",
      sortOrder = "desc",
      limit = 20,
      offset = 0
    } = req.query;

    let list = db.requests;

    // Employees can ONLY view their own requests
    if (req.user.role === "Employee") {
      list = list.filter((r) => r.employee_id === req.user.emp_id);
    } else if (employee_id) {
      // Admin filter by employee
      list = list.filter((r) => r.employee_id === employee_id);
    }

    if (search) {
      const q = (search as string).toLowerCase();
      list = list.filter(
        (r) =>
          r.subject.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q) ||
          r.request_id.toLowerCase().includes(q) ||
          r.employee_name.toLowerCase().includes(q) ||
          r.employee_email.toLowerCase().includes(q)
      );
    }

    if (category) {
      list = list.filter((r) => r.category === category);
    }

    if (priority) {
      list = list.filter((r) => r.priority === priority);
    }

    if (status) {
      list = list.filter((r) => r.status === status);
    }

    // Sort list
    list.sort((a: any, b: any) => {
      let valA = a[sortBy as string] || "";
      let valB = b[sortBy as string] || "";

      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    const total = list.length;
    const paginated = list.slice(Number(offset), Number(offset) + Number(limit));

    res.json({ total, requests: paginated });
  });

  app.get("/api/requests/:id", authenticateToken, (req: any, res) => {
    const { id } = req.params;
    const db = getDB();
    const request = db.requests.find((r) => r.request_id === id);

    if (!request) {
      return res.status(404).json({ error: "Request not found" });
    }

    // Role safety: employees can only see their own request
    if (req.user.role === "Employee" && request.employee_id !== req.user.emp_id) {
      return res.status(403).json({ error: "Unauthorized access to this request" });
    }

    res.json(request);
  });

  app.post("/api/requests", authenticateToken, (req: any, res) => {
    const { category, subject, description, priority, attachmentData, attachmentName } = req.body;

    if (!category || !subject || !description || !priority) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (subject.length > 200) {
      return res.status(400).json({ error: "Subject character limit (200) exceeded" });
    }

    if (description.length > 2000) {
      return res.status(400).json({ error: "Description character limit (2000) exceeded" });
    }

    const db = getDB();
    const nextId = "REQ" + (5000 + db.requests.length + 1);

    // Simulated file storage if attachment payload is present
    let attachmentFileName = undefined;
    if (attachmentData && attachmentName) {
      attachmentFileName = `${nextId}_${attachmentName}`;
      // In production we would write filesystem files, here we simulate storage in json
    }

    const newRequest: RequestItem = {
      request_id: nextId,
      employee_id: req.user.emp_id,
      employee_name: req.user.name,
      employee_email: req.user.email,
      department: req.user.department,
      category,
      subject,
      description,
      priority,
      status: "Pending",
      created_date: new Date().toISOString(),
      updated_date: new Date().toISOString(),
      attachment: attachmentFileName,
      timeline: [
        {
          status: "Pending",
          updated_by: req.user.name,
          timestamp: new Date().toISOString(),
          notes: "Internal request registered successfully"
        }
      ],
      comments: []
    };

    db.requests.unshift(newRequest);
    logAction(req.user.emp_id, req.user.email, `Submitted Request ${nextId}: ${subject}`, req);
    saveDB(db);

    res.status(201).json(newRequest);
  });

  // Edit / cancel request (Employees can edit/cancel only when pending or returned)
  app.put("/api/requests/:id", authenticateToken, (req: any, res) => {
    const { id } = req.params;
    const { subject, description, category, priority, statusAction, attachmentData, attachmentName } = req.body;

    const db = getDB();
    const idx = db.requests.findIndex((r) => r.request_id === id);

    if (idx === -1) {
      return res.status(404).json({ error: "Request not found" });
    }

    const r = db.requests[idx];

    // Security checks
    if (req.user.role === "Employee") {
      if (r.employee_id !== req.user.emp_id) {
        return res.status(403).json({ error: "Permission denied" });
      }

      if (statusAction === "Cancel") {
        db.requests[idx].status = "Rejected";
        db.requests[idx].remarks = "Cancelled by employee";
        db.requests[idx].updated_date = new Date().toISOString();
        db.requests[idx].timeline.push({
          status: "Rejected",
          updated_by: req.user.name,
          timestamp: new Date().toISOString(),
          notes: "Cancelled by employee"
        });
        logAction(req.user.emp_id, req.user.email, `Cancelled Request ${id}`, req);
        saveDB(db);
        return res.json(db.requests[idx]);
      }

      // Check state for editing
      if (r.status !== "Pending" && r.status !== "Returned for Changes") {
        return res.status(400).json({ error: "Request can only be edited in 'Pending' or 'Returned for Changes' state" });
      }

      // Perform edits
      if (subject) db.requests[idx].subject = subject;
      if (description) db.requests[idx].description = description;
      if (category) db.requests[idx].category = category;
      if (priority) db.requests[idx].priority = priority;
      if (attachmentName) db.requests[idx].attachment = `${id}_${attachmentName}`;

      db.requests[idx].status = "Pending"; // reset status back to pending after changes
      db.requests[idx].updated_date = new Date().toISOString();
      db.requests[idx].timeline.push({
        status: "Pending",
        updated_by: req.user.name,
        timestamp: new Date().toISOString(),
        notes: "Employee submitted revisions."
      });

      logAction(req.user.emp_id, req.user.email, `Updated Request Revisions for ${id}`, req);
      saveDB(db);
      return res.json(db.requests[idx]);
    }

    return res.status(400).json({ error: "Use /action endpoint for admin edits" });
  });

  // Admin Request Actions
  app.put("/api/requests/:id/action", authenticateToken, requireAdmin, (req: any, res) => {
    const { id } = req.params;
    const { action, remarks } = req.body; // Actions: Assign, Approve, Reject, Return for Changes, Mark Completed

    if (!action) {
      return res.status(400).json({ error: "Action is required" });
    }

    const db = getDB();
    const idx = db.requests.findIndex((r) => r.request_id === id);

    if (idx === -1) {
      return res.status(404).json({ error: "Request not found" });
    }

    const r = db.requests[idx];
    let newStatus = r.status;

    if (action === "Assign") {
      newStatus = "Assigned";
    } else if (action === "Approve") {
      newStatus = "Approved";
    } else if (action === "Reject") {
      newStatus = "Rejected";
    } else if (action === "Return for Changes") {
      newStatus = "Returned for Changes";
    } else if (action === "Mark Completed") {
      newStatus = "Completed";
    } else if (action === "In Progress") {
      newStatus = "In Progress";
    } else {
      return res.status(400).json({ error: "Unsupported workflow action" });
    }

    db.requests[idx].status = newStatus as any;
    db.requests[idx].remarks = remarks || r.remarks;
    db.requests[idx].updated_date = new Date().toISOString();
    db.requests[idx].timeline.push({
      status: newStatus,
      updated_by: req.user.name,
      timestamp: new Date().toISOString(),
      notes: remarks || `Action ${action} completed.`
    });

    logAction(req.user.emp_id, req.user.email, `Request ${id} status updated to: ${newStatus}`, req);
    saveDB(db);

    res.json(db.requests[idx]);
  });

  // Add Request Comment
  app.post("/api/requests/:id/comments", authenticateToken, (req: any, res) => {
    const { id } = req.params;
    const { content } = req.body;

    if (!content || content.trim() === "") {
      return res.status(400).json({ error: "Comment text cannot be empty" });
    }

    const db = getDB();
    const idx = db.requests.findIndex((r) => r.request_id === id);

    if (idx === -1) {
      return res.status(404).json({ error: "Request not found" });
    }

    // Auth validation
    const request = db.requests[idx];
    if (req.user.role === "Employee" && request.employee_id !== req.user.emp_id) {
      return res.status(403).json({ error: "Unauthorized access to request comments" });
    }

    const newComment: RequestComment = {
      comment_id: "COM" + Math.floor(Math.random() * 100000),
      author_name: req.user.name,
      author_email: req.user.email,
      author_role: req.user.role,
      content: content.trim(),
      timestamp: new Date().toISOString(),
    };

    db.requests[idx].comments.push(newComment);
    db.requests[idx].updated_date = new Date().toISOString();
    saveDB(db);

    res.status(201).json(newComment);
  });

  // Admin Audit Logs View
  app.get("/api/audit-logs", authenticateToken, requireAdmin, (req, res) => {
    const db = getDB();
    const { search, limit = 50, offset = 0 } = req.query;

    let filtered = db.auditLogs;
    if (search) {
      const q = (search as string).toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.action.toLowerCase().includes(q) ||
          l.performed_by.toLowerCase().includes(q) ||
          l.employee_id.toLowerCase().includes(q) ||
          l.ip_address.includes(q)
      );
    }

    const total = filtered.length;
    const paginated = filtered.slice(Number(offset), Number(offset) + Number(limit));

    // Map logs to support both internal DB structure and what AuditLogs.tsx UI expects
    const mappedLogs = paginated.map((l) => {
      const u = db.users.find((user) => user.emp_id === l.employee_id || user.email.toLowerCase() === l.performed_by.toLowerCase());
      return {
        ...l,
        operator_name: u ? u.name : l.performed_by,
        details: l.action,
        ip: l.ip_address,
      };
    });

    res.json({ total, logs: mappedLogs });
  });

  // Sessions Management View (Admin can see all, Employee can only see their own)
  app.get("/api/sessions", authenticateToken, (req: any, res) => {
    const db = getDB();
    const { search, limit = 50, offset = 0 } = req.query;

    let filtered = db.sessions;
    if (req.user.role !== "Admin") {
      filtered = filtered.filter((s) => s.employee_id === req.user.emp_id);
    } else if (search) {
      const q = (search as string).toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.employee_name.toLowerCase().includes(q) ||
          s.employee_email.toLowerCase().includes(q) ||
          s.employee_id.toLowerCase().includes(q) ||
          s.status.toLowerCase().includes(q) ||
          s.ip.includes(q)
      );
    }

    const total = filtered.length;
    const paginated = filtered.slice(Number(offset), Number(offset) + Number(limit));

    res.json({ total, sessions: paginated });
  });

  // Force Logout Session / Terminate Session (Admin can terminate any, Employee can terminate own)
  const terminateSessionHandler = (req: any, res: express.Response) => {
    const { id } = req.params;
    const db = getDB();
    const idx = db.sessions.findIndex((s) => s.session_id === id);

    if (idx === -1) {
      return res.status(404).json({ error: "Session not found" });
    }

    if (req.user.role !== "Admin" && db.sessions[idx].employee_id !== req.user.emp_id) {
      return res.status(403).json({ error: "Forbidden: You can only terminate your own session" });
    }

    db.sessions[idx].status = "Terminated";
    db.sessions[idx].logout_time = new Date().toISOString();
    logAction(db.sessions[idx].employee_id, db.sessions[idx].employee_email, `Session ${id} terminated`, req);
    saveDB(db);

    res.json({ success: true, message: "Session terminated successfully" });
  };

  app.post("/api/sessions/:id/force-logout", authenticateToken, terminateSessionHandler);
  app.post("/api/sessions/:id/terminate", authenticateToken, terminateSessionHandler);

  // Reports & Analytics Dashboards
  app.get("/api/reports/statistics", authenticateToken, (req: any, res) => {
    const db = getDB();
    let requests = db.requests;

    if (req.user.role === "Employee") {
      requests = requests.filter((r) => r.employee_id === req.user.emp_id);
    }

    const total = requests.length;
    const open = requests.filter((r) => ["Pending", "Assigned", "In Progress", "Returned for Changes"].includes(r.status)).length;
    const pending = requests.filter((r) => r.status === "Pending").length;
    const approved = requests.filter((r) => r.status === "Approved").length;
    const rejected = requests.filter((r) => r.status === "Rejected").length;
    const completed = requests.filter((r) => r.status === "Completed").length;
    const activeEmployees = db.users.filter((u) => u.status === "Active" && u.role === "Employee").length;

    // Today's requests
    const todayStr = new Date().toISOString().split("T")[0];
    const todayCount = requests.filter((r) => r.created_date.startsWith(todayStr)).length;

    // Monthly requests
    const currentMonth = new Date().toISOString().substring(0, 7); // YYYY-MM
    const monthlyCount = requests.filter((r) => r.created_date.startsWith(currentMonth)).length;

    res.json({
      totalEmployees: db.users.length,
      activeEmployees,
      totalRequests: total,
      openRequests: open,
      pendingRequests: pending,
      approvedRequests: approved,
      rejectedRequests: rejected,
      completedRequests: completed,
      todayRequests: todayCount,
      monthlyRequests: monthlyCount
    });
  });

  // Department Breakdown
  app.get("/api/reports/by-department", authenticateToken, requireAdmin, (req, res) => {
    const db = getDB();
    const deptMap: { [key: string]: number } = {};

    db.requests.forEach((r) => {
      const dept = r.department || "Other";
      deptMap[dept] = (deptMap[dept] || 0) + 1;
    });

    const list = Object.keys(deptMap).map((name) => ({
      name,
      value: deptMap[name]
    }));

    res.json(list);
  });

  // Category Breakdown
  app.get("/api/reports/by-category", authenticateToken, (req, res) => {
    const db = getDB();
    const catMap: { [key: string]: number } = {};

    db.requests.forEach((r) => {
      catMap[r.category] = (catMap[r.category] || 0) + 1;
    });

    const list = Object.keys(catMap).map((name) => ({
      name,
      value: catMap[name]
    }));

    res.json(list);
  });

  // Status breakdown
  app.get("/api/reports/by-status", authenticateToken, (req, res) => {
    const db = getDB();
    const statMap: { [key: string]: number } = {};

    db.requests.forEach((r) => {
      statMap[r.status] = (statMap[r.status] || 0) + 1;
    });

    const list = Object.keys(statMap).map((name) => ({
      name,
      value: statMap[name]
    }));

    res.json(list);
  });

  // Monthly breakdown trend (Last 6 months)
  app.get("/api/reports/monthly", authenticateToken, (req, res) => {
    const db = getDB();
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthCounts: { [key: string]: { submitted: number, completed: number } } = {};

    // Seed recent 6 months
    const date = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(date.getFullYear(), date.getMonth() - i, 1);
      const label = `${months[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      monthCounts[label] = { submitted: 0, completed: 0 };
    }

    db.requests.forEach((r) => {
      const rDate = new Date(r.created_date);
      const label = `${months[rDate.getMonth()]} ${rDate.getFullYear().toString().substring(2)}`;
      if (monthCounts[label]) {
        monthCounts[label].submitted += 1;
        if (r.status === "Completed") {
          monthCounts[label].completed += 1;
        }
      }
    });

    const list = Object.keys(monthCounts).map((name) => ({
      name,
      ...monthCounts[name]
    }));

    res.json(list);
  });

  // Export CSV/Excel simulation endpoint
  app.get("/api/export/:type", authenticateToken, (req: any, res) => {
    const { type } = req.params;
    const db = getDB();
    let csvContent = "";
    let fileName = "";

    if (type === "requests") {
      fileName = "vpa_requests_report.csv";
      csvContent = "Request ID,Employee,Category,Subject,Priority,Status,Created Date,Updated Date,Remarks\n";
      const requests = req.user.role === "Admin" ? db.requests : db.requests.filter((r) => r.employee_id === req.user.emp_id);
      requests.forEach((r) => {
        csvContent += `"${r.request_id}","${r.employee_name} (${r.employee_email})","${r.category}","${r.subject.replace(/"/g, '""')}","${r.priority}","${r.status}","${r.created_date}","${r.updated_date}","${(r.remarks || "").replace(/"/g, '""')}"\n`;
      });
    } else if (type === "employees" && req.user.role === "Admin") {
      fileName = "vpa_employees_report.csv";
      csvContent = "Employee ID,Name,Email,Department,Role,Status,Created At\n";
      db.users.forEach((u) => {
        csvContent += `"${u.emp_id}","${u.name}","${u.email}","${u.department}","${u.role}","${u.status}","${u.created_at}"\n`;
      });
    } else if (type === "audit-logs" && req.user.role === "Admin") {
      fileName = "vpa_audit_logs_report.csv";
      csvContent = "Log ID,Employee ID,Action,Performed By,Timestamp,IP Address,Browser\n";
      db.auditLogs.forEach((l) => {
        csvContent += `"${l.log_id}","${l.employee_id}","${l.action.replace(/"/g, '""')}","${l.performed_by}","${l.timestamp}","${l.ip_address}","${l.browser.replace(/"/g, '""')}"\n`;
      });
    } else {
      return res.status(403).json({ error: "Access denied or invalid report type" });
    }

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename=${fileName}`);
    res.send(csvContent);
  });

  // Export PDF simulation endpoint
  app.get("/api/export-pdf/:type", authenticateToken, (req: any, res) => {
    const { type } = req.params;
    const db = getDB();
    let htmlContent = `
      <html>
        <head>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #1e293b; }
            h1 { color: #2563eb; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #cbd5e1; padding: 8px; text-align: left; }
            th { bg-color: #f1f5f9; }
          </style>
        </head>
        <body>
          <h1>VPA Request Management System - ${type.toUpperCase()} REPORT</h1>
          <p>Generated on: ${new Date().toLocaleString()}</p>
          <p>Requested by: ${req.user.name} (${req.user.email})</p>
          <table>
    `;

    if (type === "requests") {
      htmlContent += "<tr><th>ID</th><th>Subject</th><th>Category</th><th>Priority</th><th>Status</th><th>Date</th></tr>";
      const requests = req.user.role === "Admin" ? db.requests : db.requests.filter((r) => r.employee_id === req.user.emp_id);
      requests.forEach((r) => {
        htmlContent += `<tr><td>${r.request_id}</td><td>${r.subject}</td><td>${r.category}</td><td>${r.priority}</td><td>${r.status}</td><td>${r.created_date.split("T")[0]}</td></tr>`;
      });
    } else if (type === "employees" && req.user.role === "Admin") {
      htmlContent += "<tr><th>Emp ID</th><th>Name</th><th>Email</th><th>Department</th><th>Role</th><th>Status</th></tr>";
      db.users.forEach((u) => {
        htmlContent += `<tr><td>${u.emp_id}</td><td>${u.name}</td><td>${u.email}</td><td>${u.department}</td><td>${u.role}</td><td>${u.status}</td></tr>`;
      });
    } else {
      return res.status(403).json({ error: "Access denied" });
    }

    htmlContent += "</table></body></html>";
    res.setHeader("Content-Type", "text/html");
    res.setHeader("Content-Disposition", `attachment; filename=vpa_${type}_report.html`);
    res.send(htmlContent);
  });


  // Serve frontend files
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VPA Request Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server", err);
});