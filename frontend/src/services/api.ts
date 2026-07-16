import axios from 'axios';

const API_BASE = 'http://localhost:8000/api/';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to append JWT token
api.interceptors.request.use(
  (config: any) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: any) => Promise.reject(error)
);

// Response interceptor to catch token expiry (401)
api.interceptors.response.use(
  (response: any) => response,
  (error: any) => {
    if (error.response && error.response.status === 401) {
      // Clear token and redirect if unauth
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Built-in accounts for easy Simulator Switch
export const SIMULATOR_CREDENTIALS = {
  ADMIN: { username: 'admin', password: 'admin123' },
  AGENT: { username: 'agent_john', password: 'agent123' },
  CUSTOMER: { username: 'cust_neha', password: 'cust123' },
};

export const apiService = {
  // Auth endpoints
  login: async (username: string, password: string) => {
    const res = await api.post('auth/login/', { username, password });
    localStorage.setItem('token', res.data.access);
    
    // Decode user info from JWT payload
    const token = res.data.access;
    const payload = JSON.parse(atob(token.split('.')[1]));
    const user = {
      id: payload.user_id,
      username: payload.username,
      email: payload.email,
      role: payload.role,
    };
    localStorage.setItem('user', JSON.stringify(user));
    return { token, user };
  },

  register: async (username: string, email: string, password: string, role: string = 'CUSTOMER') => {
    const res = await api.post('auth/register/', { username, email, password, role });
    return res.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Tickets endpoints
  getTickets: async () => {
    const res = await api.get('tickets/');
    return res.data;
  },

  getTicketDetail: async (id: number | string) => {
    const res = await api.get(`tickets/${id}/`);
    return res.data;
  },

  createTicket: async (title: string, description: string, category: string, priority: string) => {
    const res = await api.post('tickets/', { title, description, category, priority });
    return res.data;
  },

  updateTicketStatus: async (id: number | string, status: string) => {
    const res = await api.patch(`tickets/${id}/`, { status });
    return res.data;
  },

  assignTicketToMe: async (id: number | string) => {
    const res = await api.post(`tickets/${id}/assign_to_me/`);
    return res.data;
  },

  // Messages endpoints
  postMessage: async (ticketId: number | string, content: string, isInternalNote: boolean = false) => {
    const res = await api.post('messages/', {
      ticket: ticketId,
      content,
      is_internal_note: isInternalNote,
    });
    return res.data;
  },

  // AI Copilot endpoints
  getAiDraftReply: async (ticketId: number | string) => {
    const res = await api.post('ai-draft/', { ticket_id: ticketId });
    return res.data;
  },

  // Analytics endpoints
  getAnalytics: async () => {
    const res = await api.get('analytics/');
    return res.data;
  },

  // Audit Logs
  getAuditLogs: async () => {
    const res = await api.get('audit-logs/');
    return res.data;
  },

  // Notifications
  getNotifications: async () => {
    const res = await api.get('notifications/');
    return res.data;
  },

  markNotificationsRead: async () => {
    const res = await api.post('notifications/mark_all_read/');
    return res.data;
  },
};
