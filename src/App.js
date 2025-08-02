import React, { useState, useEffect } from 'react';
import './styles.css';

// Mock data for demonstration
const mockEmployees = [
  { id: 1, name: 'John Smith', email: 'john.smith@sap.com', department: 'Engineering', manager: 'Sarah Johnson', leaveBalance: { annual: 20, sick: 10, personal: 5 } },
  { id: 2, name: 'Sarah Johnson', email: 'sarah.johnson@sap.com', department: 'Engineering', manager: 'Mike Wilson', leaveBalance: { annual: 15, sick: 8, personal: 3 } },
  { id: 3, name: 'Mike Wilson', email: 'mike.wilson@sap.com', department: 'Engineering', manager: 'Lisa Brown', leaveBalance: { annual: 18, sick: 12, personal: 4 } },
  { id: 4, name: 'Lisa Brown', email: 'lisa.brown@sap.com', department: 'Engineering', manager: 'David Lee', leaveBalance: { annual: 22, sick: 10, personal: 5 } },
  { id: 5, name: 'David Lee', email: 'david.lee@sap.com', department: 'Engineering', manager: null, leaveBalance: { annual: 25, sick: 15, personal: 6 } }
];

const mockLeaveRequests = [
  { id: 1, employeeId: 1, employeeName: 'John Smith', type: 'Annual', startDate: '2024-01-15', endDate: '2024-01-19', days: 5, reason: 'Family vacation', status: 'Pending', submittedDate: '2024-01-02' },
  { id: 2, employeeId: 2, employeeName: 'Sarah Johnson', type: 'Sick', startDate: '2024-01-10', endDate: '2024-01-10', days: 1, reason: 'Not feeling well', status: 'Approved', submittedDate: '2024-01-09' },
  { id: 3, employeeId: 3, employeeName: 'Mike Wilson', type: 'Personal', startDate: '2024-01-25', endDate: '2024-01-25', days: 1, reason: 'Personal appointment', status: 'Rejected', submittedDate: '2024-01-20' }
];

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentUser, setCurrentUser] = useState(mockEmployees[0]); // Default to first employee
  const [employees, setEmployees] = useState(mockEmployees);
  const [leaveRequests, setLeaveRequests] = useState(mockLeaveRequests);
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');

  // New request form state
  const [newRequest, setNewRequest] = useState({
    type: 'Annual',
    startDate: '',
    endDate: '',
    reason: ''
  });

  // New employee form state
  const [newEmployee, setNewEmployee] = useState({
    name: '',
    email: '',
    department: '',
    manager: ''
  });

  // Calculate leave statistics
  const getLeaveStats = () => {
    const totalRequests = leaveRequests.length;
    const pendingRequests = leaveRequests.filter(req => req.status === 'Pending').length;
    const approvedRequests = leaveRequests.filter(req => req.status === 'Approved').length;
    const rejectedRequests = leaveRequests.filter(req => req.status === 'Rejected').length;
    
    return { totalRequests, pendingRequests, approvedRequests, rejectedRequests };
  };

  // Filter leave requests
  const filteredRequests = leaveRequests.filter(request => {
    const matchesSearch = request.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || request.status === filterStatus;
    const matchesType = filterType === 'all' || request.type === filterType;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Handle new leave request submission
  const handleSubmitRequest = (e) => {
    e.preventDefault();
    
    const startDate = new Date(newRequest.startDate);
    const endDate = new Date(newRequest.endDate);
    const days = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    
    const request = {
      id: leaveRequests.length + 1,
      employeeId: currentUser.id,
      employeeName: currentUser.name,
      type: newRequest.type,
      startDate: newRequest.startDate,
      endDate: newRequest.endDate,
      days,
      reason: newRequest.reason,
      status: 'Pending',
      submittedDate: new Date().toISOString().split('T')[0]
    };
    
    setLeaveRequests([...leaveRequests, request]);
    setShowNewRequestModal(false);
    setNewRequest({ type: 'Annual', startDate: '', endDate: '', reason: '' });
  };

  // Handle leave request approval/rejection
  const handleRequestAction = (requestId, action) => {
    setLeaveRequests(leaveRequests.map(req => 
      req.id === requestId ? { ...req, status: action } : req
    ));
  };

  // Handle new employee submission
  const handleSubmitEmployee = (e) => {
    e.preventDefault();
    
    const employee = {
      id: employees.length + 1,
      ...newEmployee,
      leaveBalance: { annual: 20, sick: 10, personal: 5 }
    };
    
    setEmployees([...employees, employee]);
    setShowEmployeeModal(false);
    setNewEmployee({ name: '', email: '', department: '', manager: '' });
  };

  const stats = getLeaveStats();

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo">
            <img src="https://www.sap.com/dam/application/shared/logos/sap-logo-svg.svg" alt="SAP Logo" />
            <h1>Leave Management System</h1>
          </div>
          <div className="user-info">
            <span>Welcome, {currentUser.name}</span>
            <select 
              value={currentUser.id} 
              onChange={(e) => setCurrentUser(employees.find(emp => emp.id === parseInt(e.target.value)))}
              className="user-selector"
            >
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name}</option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="nav">
        <button 
          className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          📊 Dashboard
        </button>
        <button 
          className={`nav-btn ${activeTab === 'requests' ? 'active' : ''}`}
          onClick={() => setActiveTab('requests')}
        >
          📝 Leave Requests
        </button>
        <button 
          className={`nav-btn ${activeTab === 'employees' ? 'active' : ''}`}
          onClick={() => setActiveTab('employees')}
        >
          👥 Employees
        </button>
        <button 
          className={`nav-btn ${activeTab === 'reports' ? 'active' : ''}`}
          onClick={() => setActiveTab('reports')}
        >
          📈 Reports
        </button>
      </nav>

      {/* Main Content */}
      <main className="main-content">
        {activeTab === 'dashboard' && (
          <div className="dashboard">
            <div className="dashboard-header">
              <h2>Employee Dashboard</h2>
              <button 
                className="btn btn-primary"
                onClick={() => setShowNewRequestModal(true)}
              >
                + New Leave Request
              </button>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Leave Balance</h3>
                <div className="balance-grid">
                  <div className="balance-item">
                    <span className="balance-label">Annual</span>
                    <span className="balance-value">{currentUser.leaveBalance.annual}</span>
                  </div>
                  <div className="balance-item">
                    <span className="balance-label">Sick</span>
                    <span className="balance-value">{currentUser.leaveBalance.sick}</span>
                  </div>
                  <div className="balance-item">
                    <span className="balance-label">Personal</span>
                    <span className="balance-value">{currentUser.leaveBalance.personal}</span>
                  </div>
                </div>
              </div>

              <div className="stat-card">
                <h3>Recent Requests</h3>
                <div className="recent-requests">
                  {leaveRequests
                    .filter(req => req.employeeId === currentUser.id)
                    .slice(0, 3)
                    .map(request => (
                      <div key={request.id} className="recent-request">
                        <span className={`status-badge ${request.status.toLowerCase()}`}>
                          {request.status}
                        </span>
                        <span>{request.type} - {request.days} days</span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="stat-card">
                <h3>System Overview</h3>
                <div className="overview-stats">
                  <div className="overview-item">
                    <span>Total Requests</span>
                    <span>{stats.totalRequests}</span>
                  </div>
                  <div className="overview-item">
                    <span>Pending</span>
                    <span className="pending">{stats.pendingRequests}</span>
                  </div>
                  <div className="overview-item">
                    <span>Approved</span>
                    <span className="approved">{stats.approvedRequests}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <div className="action-buttons">
                <button className="btn btn-secondary">View Calendar</button>
                <button className="btn btn-secondary">Download Report</button>
                <button className="btn btn-secondary">Request Overtime</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'requests' && (
          <div className="requests">
            <div className="requests-header">
              <h2>Leave Requests</h2>
              <div className="filters">
                <input
                  type="text"
                  placeholder="Search requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <select 
                  value={filterStatus} 
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Approved">Approved</option>
                  <option value="Rejected">Rejected</option>
                </select>
                <select 
                  value={filterType} 
                  onChange={(e) => setFilterType(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All Types</option>
                  <option value="Annual">Annual</option>
                  <option value="Sick">Sick</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>
            </div>

            <div className="requests-table">
              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Type</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Days</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map(request => (
                    <tr key={request.id}>
                      <td>{request.employeeName}</td>
                      <td>{request.type}</td>
                      <td>{request.startDate}</td>
                      <td>{request.endDate}</td>
                      <td>{request.days}</td>
                      <td>{request.reason}</td>
                      <td>
                        <span className={`status-badge ${request.status.toLowerCase()}`}>
                          {request.status}
                        </span>
                      </td>
                      <td>
                        {request.status === 'Pending' && (
                          <div className="action-buttons">
                            <button 
                              className="btn btn-sm btn-success"
                              onClick={() => handleRequestAction(request.id, 'Approved')}
                            >
                              Approve
                            </button>
                            <button 
                              className="btn btn-sm btn-danger"
                              onClick={() => handleRequestAction(request.id, 'Rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="employees">
            <div className="employees-header">
              <h2>Employee Management</h2>
              <button 
                className="btn btn-primary"
                onClick={() => setShowEmployeeModal(true)}
              >
                + Add Employee
              </button>
            </div>

            <div className="employees-grid">
              {employees.map(employee => (
                <div key={employee.id} className="employee-card">
                  <div className="employee-avatar">
                    {employee.name.charAt(0)}
                  </div>
                  <div className="employee-info">
                    <h3>{employee.name}</h3>
                    <p>{employee.email}</p>
                    <p>Department: {employee.department}</p>
                    <p>Manager: {employee.manager || 'None'}</p>
                  </div>
                  <div className="employee-balance">
                    <div className="balance-item">
                      <span>Annual: {employee.leaveBalance.annual}</span>
                    </div>
                    <div className="balance-item">
                      <span>Sick: {employee.leaveBalance.sick}</span>
                    </div>
                    <div className="balance-item">
                      <span>Personal: {employee.leaveBalance.personal}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="reports">
            <h2>Reports & Analytics</h2>
            
            <div className="reports-grid">
              <div className="report-card">
                <h3>Leave Distribution</h3>
                <div className="chart-placeholder">
                  <div className="chart-bar" style={{ height: '60%', backgroundColor: '#4CAF50' }}></div>
                  <div className="chart-bar" style={{ height: '40%', backgroundColor: '#FF9800' }}></div>
                  <div className="chart-bar" style={{ height: '20%', backgroundColor: '#F44336' }}></div>
                </div>
                <div className="chart-labels">
                  <span>Annual</span>
                  <span>Sick</span>
                  <span>Personal</span>
                </div>
              </div>

              <div className="report-card">
                <h3>Monthly Trends</h3>
                <div className="trend-chart">
                  <div className="trend-line"></div>
                  <div className="trend-points">
                    <div className="point" style={{ left: '10%', bottom: '20%' }}></div>
                    <div className="point" style={{ left: '30%', bottom: '40%' }}></div>
                    <div className="point" style={{ left: '50%', bottom: '60%' }}></div>
                    <div className="point" style={{ left: '70%', bottom: '30%' }}></div>
                    <div className="point" style={{ left: '90%', bottom: '50%' }}></div>
                  </div>
                </div>
              </div>

              <div className="report-card">
                <h3>Department Summary</h3>
                <div className="department-stats">
                  <div className="dept-stat">
                    <span>Engineering</span>
                    <span>45 requests</span>
                  </div>
                  <div className="dept-stat">
                    <span>Sales</span>
                    <span>32 requests</span>
                  </div>
                  <div className="dept-stat">
                    <span>Marketing</span>
                    <span>28 requests</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="export-section">
              <h3>Export Reports</h3>
              <div className="export-buttons">
                <button className="btn btn-secondary">Export to Excel</button>
                <button className="btn btn-secondary">Export to PDF</button>
                <button className="btn btn-secondary">Generate Summary</button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* New Request Modal */}
      {showNewRequestModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>New Leave Request</h3>
              <button 
                className="modal-close"
                onClick={() => setShowNewRequestModal(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmitRequest}>
              <div className="form-group">
                <label>Leave Type</label>
                <select 
                  value={newRequest.type}
                  onChange={(e) => setNewRequest({...newRequest, type: e.target.value})}
                  required
                >
                  <option value="Annual">Annual Leave</option>
                  <option value="Sick">Sick Leave</option>
                  <option value="Personal">Personal Leave</option>
                </select>
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input 
                  type="date"
                  value={newRequest.startDate}
                  onChange={(e) => setNewRequest({...newRequest, startDate: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input 
                  type="date"
                  value={newRequest.endDate}
                  onChange={(e) => setNewRequest({...newRequest, endDate: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Reason</label>
                <textarea 
                  value={newRequest.reason}
                  onChange={(e) => setNewRequest({...newRequest, reason: e.target.value})}
                  required
                />
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowNewRequestModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Employee Modal */}
      {showEmployeeModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add New Employee</h3>
              <button 
                className="modal-close"
                onClick={() => setShowEmployeeModal(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmitEmployee}>
              <div className="form-group">
                <label>Name</label>
                <input 
                  type="text"
                  value={newEmployee.name}
                  onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input 
                  type="email"
                  value={newEmployee.email}
                  onChange={(e) => setNewEmployee({...newEmployee, email: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input 
                  type="text"
                  value={newEmployee.department}
                  onChange={(e) => setNewEmployee({...newEmployee, department: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Manager</label>
                <select 
                  value={newEmployee.manager}
                  onChange={(e) => setNewEmployee({...newEmployee, manager: e.target.value})}
                >
                  <option value="">Select Manager</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.name}>{emp.name}</option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" onClick={() => setShowEmployeeModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Add Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default App; 