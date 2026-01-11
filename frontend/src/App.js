import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import '@/App.css';

// Import module pages
import HealthOS from './pages/HealthOS';
import EduOS from './pages/EduOS';
import BizOS from './pages/BizOS';
import CreatixOS from './pages/CreatixOS';
import CyberOS from './pages/CyberOS';
import VoiceOS from './pages/VoiceOS';
import MediaOS from './pages/MediaOS';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth Context
const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
    setLoading(false);
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Landing Page Component
const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white">
      {/* Header */}
      <header className="container mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center text-2xl font-bold">
            A
          </div>
          <span className="text-2xl font-bold">AMARTHA.IO</span>
        </div>
        <div className="space-x-4">
          <button
            onClick={() => navigate('/login')}
            className="px-6 py-2 border border-white rounded-lg hover:bg-white hover:text-purple-900 transition"
            data-testid="landing-login-btn"
          >
            Login
          </button>
          <button
            onClick={() => navigate('/register')}
            className="px-6 py-2 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg hover:opacity-90 transition"
            data-testid="landing-register-btn"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <h1 className="text-5xl md:text-7xl font-bold leading-tight" data-testid="landing-title">
            WORLD'S FIRST
            <br />
            <span className="bg-gradient-to-r from-green-400 to-blue-500 text-transparent bg-clip-text">
              SELF-EVOLVING AI
            </span>
            <br />
            OPERATING SYSTEM
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto">
            One Platform. Every Industry. Autonomous Intelligence Network.
          </p>
          <div className="flex justify-center gap-4 pt-6">
            <button
              onClick={() => navigate('/register')}
              className="px-8 py-4 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg text-lg font-semibold hover:scale-105 transition"
              data-testid="hero-cta-btn"
            >
              Start Free Trial (1 Day)
            </button>
          </div>
        </div>
      </section>

      {/* Modules Grid */}
      <section className="container mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center mb-12">7 Powerful AI Modules</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[
            { name: 'HealthOS', icon: '🏥', desc: 'AI Health Analysis' },
            { name: 'EduOS', icon: '📚', desc: 'Universal Learning' },
            { name: 'BizOS', icon: '💼', desc: 'Business Intelligence' },
            { name: 'CreatixOS', icon: '🎨', desc: 'Creative AI' },
            { name: 'CyberOS', icon: '🔐', desc: 'Security Shield' },
            { name: 'VoiceOS', icon: '📞', desc: 'AI Voice System' },
            { name: 'MediaOS', icon: '🎬', desc: 'Media Automation' },
          ].map((module, idx) => (
            <div
              key={idx}
              className="bg-white/10 backdrop-blur-lg rounded-xl p-6 hover:bg-white/20 transition cursor-pointer"
              data-testid={`module-card-${module.name.toLowerCase()}`}
            >
              <div className="text-5xl mb-3">{module.icon}</div>
              <h3 className="text-xl font-bold mb-2">{module.name}</h3>
              <p className="text-gray-300 text-sm">{module.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Lines */}
      <section className="container mx-auto px-6 py-20 text-center border-t border-white/20">
        <div className="max-w-3xl mx-auto space-y-4">
          <p className="text-2xl font-bold">📌 Bottom Lines:</p>
          <p className="text-3xl font-bold">The World's First Universal AI OS</p>
          <p className="text-xl text-gray-300">MASTER CONCEPT</p>
          <p className="text-lg">This is not a tool. This is a global AI system.</p>
          <p className="text-xl">✨ friendly + powerful + trustable</p>
          <p className="text-xl">🚀 One Platform. Every Industry.</p>
          <p className="text-xl">🧠 Autonomous Intelligence Network</p>
          <p className="text-lg text-gray-300 mt-6">
            💡 If affordability is not the primary limit and your main identity is
            AI-driven products + intelligence platform → Go with Amartha.io
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto px-6 py-8 text-center text-gray-400 border-t border-white/20">
        <p>&copy; 2025 Amartha.io - All Rights Reserved</p>
      </footer>
    </div>
  );
};

// Register Component
const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    mobile: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API}/auth/register`, formData);
      login(response.data.access_token, response.data.user);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center px-6">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-white mb-6 text-center" data-testid="register-title">Create Account</h2>
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded mb-4" data-testid="register-error">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white mb-2">Full Name</label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your full name"
              data-testid="register-fullname-input"
            />
          </div>
          <div>
            <label className="block text-white mb-2">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@email.com"
              data-testid="register-email-input"
            />
          </div>
          <div>
            <label className="block text-white mb-2">Mobile</label>
            <input
              type="tel"
              required
              value={formData.mobile}
              onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+91 9876543210"
              data-testid="register-mobile-input"
            />
          </div>
          <div>
            <label className="block text-white mb-2">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
              data-testid="register-password-input"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
            data-testid="register-submit-btn"
          >
            {loading ? 'Creating Account...' : 'Start Free Trial'}
          </button>
        </form>
        <p className="text-white text-center mt-6">
          Already have an account?{' '}
          <button onClick={() => navigate('/login')} className="text-blue-300 hover:underline" data-testid="register-login-link">
            Login
          </button>
        </p>
      </div>
    </div>
  );
};

// Login Component
const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API}/auth/login`, formData);
      login(response.data.access_token, response.data.user);
      if (response.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center px-6">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md">
        <h2 className="text-3xl font-bold text-white mb-6 text-center" data-testid="login-title">Welcome Back</h2>
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded mb-4" data-testid="login-error">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white mb-2">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@email.com"
              data-testid="login-email-input"
            />
          </div>
          <div>
            <label className="block text-white mb-2">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="••••••••"
              data-testid="login-password-input"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-green-400 to-blue-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
            data-testid="login-submit-btn"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <p className="text-white text-center mt-6">
          Don't have an account?{' '}
          <button onClick={() => navigate('/register')} className="text-blue-300 hover:underline" data-testid="login-register-link">
            Register
          </button>
        </p>
      </div>
    </div>
  );
};

// Admin Login
const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post(`${API}/admin/login`, formData);
      login(response.data.access_token, response.data.user);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.detail || 'Admin login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black flex items-center justify-center px-6">
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 w-full max-w-md border-2 border-yellow-500">
        <div className="text-center mb-6">
          <div className="text-4xl mb-2">👑</div>
          <h2 className="text-3xl font-bold text-white" data-testid="admin-login-title">Admin Access</h2>
          <p className="text-gray-300 text-sm mt-2">Amartha.io Control Panel</p>
        </div>
        {error && (
          <div className="bg-red-500/20 border border-red-500 text-red-200 px-4 py-3 rounded mb-4" data-testid="admin-login-error">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-white mb-2">Username</label>
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              placeholder="admin@amartha.io"
              data-testid="admin-username-input"
            />
          </div>
          <div>
            <label className="block text-white mb-2">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500"
              placeholder="••••••••"
              data-testid="admin-password-input"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
            data-testid="admin-login-submit-btn"
          >
            {loading ? 'Authenticating...' : 'Access Admin Panel'}
          </button>
        </form>
        <p className="text-gray-400 text-center text-xs mt-6">
          Default: admin@amartha.io / Admin@123
        </p>
      </div>
    </div>
  );
};

// User Dashboard
const UserDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [subscription, setSubscription] = useState(null);

  useEffect(() => {
    const fetchSubscription = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API}/user/subscription`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSubscription(response.data);
      } catch (err) {
        console.error('Failed to fetch subscription:', err);
      }
    };
    fetchSubscription();
  }, []);

  const modules = [
    { id: 'healthos', name: 'HealthOS', icon: '🏥', desc: 'AI Health Analysis', color: 'from-red-500 to-pink-500' },
    { id: 'eduos', name: 'EduOS', icon: '📚', desc: 'Universal Learning', color: 'from-blue-500 to-cyan-500' },
    { id: 'bizos', name: 'BizOS', icon: '💼', desc: 'Business Intelligence', color: 'from-green-500 to-emerald-500' },
    { id: 'creatixos', name: 'CreatixOS', icon: '🎨', desc: 'Creative & Media Studio', color: 'from-purple-500 to-pink-500' },
    { id: 'cyberos', name: 'CyberOS', icon: '🔐', desc: 'Security Shield', color: 'from-gray-700 to-gray-900' },
    { id: 'voiceos', name: 'VoiceOS', icon: '📞', desc: 'AI Voice System', color: 'from-orange-500 to-red-500' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-lg flex items-center justify-center text-xl font-bold">
              A
            </div>
            <span className="text-xl font-bold text-white">AMARTHA.IO</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-white" data-testid="user-welcome">
              <span className="text-sm text-gray-300">Welcome,</span>
              <p className="font-semibold">{user?.full_name}</p>
            </div>
            {subscription?.trial_active && (
              <div className="px-4 py-2 bg-yellow-500/20 border border-yellow-500 rounded-lg text-yellow-300 text-sm" data-testid="trial-badge">
                🎁 Trial Active
              </div>
            )}
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-500/20 border border-red-500 text-red-300 rounded-lg hover:bg-red-500/30 transition"
              data-testid="logout-btn"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2" data-testid="dashboard-title">Your AI Operating System</h1>
          <p className="text-gray-300">Choose a module to get started</p>
        </div>

        {/* Modules Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {modules.map((module) => {
            const isLocked = subscription?.subscription_plan === 'trial' && !subscription?.trial_active;
            
            return (
              <div
                key={module.id}
                onClick={() => !isLocked && navigate(`/module/${module.id}`)}
                className={`relative bg-white/10 backdrop-blur-lg rounded-xl p-6 border-2 border-transparent hover:border-white/40 transition cursor-pointer group ${
                  isLocked ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                data-testid={`module-tile-${module.id}`}
              >
                {isLocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl backdrop-blur-sm">
                    <div className="text-center">
                      <div className="text-4xl mb-2">🔒</div>
                      <p className="text-white font-semibold">Upgrade to Unlock</p>
                    </div>
                  </div>
                )}
                <div className={`w-16 h-16 bg-gradient-to-br ${module.color} rounded-xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition`}>
                  {module.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{module.name}</h3>
                <p className="text-gray-300 text-sm">{module.desc}</p>
                {subscription?.is_trial && subscription?.trial_active && (
                  <div className="mt-3 text-xs text-yellow-300 flex items-center">
                    <span>⚡ Trial: 25% Output</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Upgrade CTA */}
        {subscription?.subscription_plan === 'trial' && (
          <div className="mt-12 bg-gradient-to-r from-green-400 to-blue-500 rounded-2xl p-8 text-center" data-testid="upgrade-cta">
            <h2 className="text-3xl font-bold text-white mb-4">Unlock Full Power</h2>
            <p className="text-white/90 mb-6">Get unlimited access to all modules with premium features</p>
            <button className="px-8 py-3 bg-white text-purple-900 rounded-lg font-semibold hover:scale-105 transition" data-testid="upgrade-btn">
              View Plans
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Admin Dashboard
const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'ai-chat', 'omni', 'support'
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  const [omniAnalysis, setOmniAnalysis] = useState(null);
  const [omniLoading, setOmniLoading] = useState(false);
  const [omniChat, setOmniChat] = useState('');
  const [omniChatResponse, setOmniChatResponse] = useState(null);
  const [omniChatLoading, setOmniChatLoading] = useState(false);
  const [omniChatHistory, setOmniChatHistory] = useState([]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API}/admin/analytics`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAnalytics(response.data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      }
    };
    fetchAnalytics();
  }, []);

  const handleAiChat = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    
    setAiLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/admin/ai-chat`,
        { query: aiQuery },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAiResponse(response.data.response);
      setChatHistory([{ query: aiQuery, response: response.data.response }, ...chatHistory]);
      setAiQuery('');
    } catch (err) {
      alert('AI Chat failed');
    } finally {
      setAiLoading(false);
    }
  };

  const runOmniAnalysis = async () => {
    setOmniLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/omni/system-analysis`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOmniAnalysis(response.data.analysis);
    } catch (err) {
      alert('OMNI Analysis failed');
    } finally {
      setOmniLoading(false);
    }
  };

  const handleOmniChat = async (e) => {
    e.preventDefault();
    if (!omniChat.trim()) return;
    
    setOmniChatLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/omni/chat`,
        { query: omniChat, current_analysis: omniAnalysis },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOmniChatResponse(response.data.response);
      setOmniChatHistory([{ query: omniChat, response: response.data.response }, ...omniChatHistory]);
      setOmniChat('');
    } catch (err) {
      alert('OMNI Chat failed');
    } finally {
      setOmniChatLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-black">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-lg border-b border-yellow-500/50">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="text-3xl">👑</div>
            <div>
              <span className="text-xl font-bold text-white">ADMIN PANEL</span>
              <p className="text-xs text-gray-300">Amartha.io Master Control</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-white">
              <p className="font-semibold">{user?.full_name}</p>
              <p className="text-xs text-yellow-300">🆓 Free Forever</p>
            </div>
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-500/20 border border-red-500 text-red-300 rounded-lg hover:bg-red-500/30 transition"
              data-testid="admin-logout-btn"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <div className="container mx-auto px-6 py-12">
        {/* Tab Navigation */}
        <div className="flex space-x-4 mb-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap ${activeTab === 'overview' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
            data-testid="admin-tab-overview"
          >
            📊 Overview
          </button>
          <button
            onClick={() => setActiveTab('ai-chat')}
            className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap ${activeTab === 'ai-chat' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
            data-testid="admin-tab-ai"
          >
            🤖 AI Assistant
          </button>
          <button
            onClick={() => setActiveTab('omni')}
            className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap ${activeTab === 'omni' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
            data-testid="admin-tab-omni"
          >
            🧠 OMNI-GOVERNOR
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`px-6 py-3 rounded-lg font-semibold whitespace-nowrap ${activeTab === 'integrations' ? 'bg-yellow-500 text-black' : 'bg-white/10 text-white hover:bg-white/20'}`}
            data-testid="admin-tab-integrations"
          >
            🔌 Integrations
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            <h1 className="text-4xl font-bold text-white mb-8" data-testid="admin-dashboard-title">System Overview</h1>

            {/* Analytics Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20" data-testid="analytics-total-users">
                <div className="text-3xl mb-2">👥</div>
                <h3 className="text-gray-300 text-sm mb-1">Total Users</h3>
                <p className="text-3xl font-bold text-white">{analytics?.total_users || 0}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20" data-testid="analytics-trial-users">
                <div className="text-3xl mb-2">🎁</div>
                <h3 className="text-gray-300 text-sm mb-1">Trial Users</h3>
                <p className="text-3xl font-bold text-white">{analytics?.trial_users || 0}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20" data-testid="analytics-paid-users">
                <div className="text-3xl mb-2">💎</div>
                <h3 className="text-gray-300 text-sm mb-1">Paid Users</h3>
                <p className="text-3xl font-bold text-white">{analytics?.paid_users || 0}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20" data-testid="analytics-feedback">
                <div className="text-3xl mb-2">💬</div>
                <h3 className="text-gray-300 text-sm mb-1">Total Feedback</h3>
                <p className="text-3xl font-bold text-white">{analytics?.total_feedback || 0}</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl p-6 cursor-pointer hover:scale-105 transition" data-testid="admin-action-users">
                <div className="text-3xl mb-3">📊</div>
                <h3 className="text-xl font-bold text-white mb-2">Manage Users</h3>
                <p className="text-white/80 text-sm">View and manage all users</p>
              </div>
              <div
                onClick={() => setActiveTab('omni')}
                className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl p-6 cursor-pointer hover:scale-105 transition"
                data-testid="admin-action-omni"
              >
                <div className="text-3xl mb-3">🧠</div>
                <h3 className="text-xl font-bold text-white mb-2">OMNI-GOVERNOR</h3>
                <p className="text-white/80 text-sm">Super AI monitoring</p>
              </div>
              <div
                onClick={() => setActiveTab('ai-chat')}
                className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl p-6 cursor-pointer hover:scale-105 transition"
                data-testid="admin-action-ai"
              >
                <div className="text-3xl mb-3">🤖</div>
                <h3 className="text-xl font-bold text-white mb-2">AI Assistant</h3>
                <p className="text-white/80 text-sm">Chat with your AI</p>
              </div>
            </div>
          </>
        )}

        {/* AI Chat Tab */}
        {activeTab === 'ai-chat' && (
          <div>
            <h1 className="text-4xl font-bold text-white mb-8">🤖 Admin AI Assistant</h1>
            
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
              <form onSubmit={handleAiChat} className="space-y-4">
                <textarea
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-yellow-500 h-32"
                  placeholder="Ask me anything: analytics, user insights, growth strategies, YouTube ideas, system optimization..."
                  data-testid="admin-ai-query"
                />
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-8 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg font-semibold text-black hover:opacity-90 disabled:opacity-50"
                  data-testid="admin-ai-submit"
                >
                  {aiLoading ? '🤖 AI Thinking...' : '💬 Ask AI'}
                </button>
              </form>

              {aiResponse && (
                <div className="mt-6 bg-green-500/20 border border-green-500 rounded-lg p-6">
                  <h3 className="text-white font-bold mb-2">AI Response:</h3>
                  <p className="text-gray-200 whitespace-pre-wrap">
                    {typeof aiResponse === 'string' ? aiResponse : (aiResponse.response || JSON.stringify(aiResponse, null, 2))}
                  </p>
                  {aiResponse.recommendations && aiResponse.recommendations.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-white font-semibold mb-2">Recommendations:</h4>
                      <ul className="list-disc list-inside text-gray-200">
                        {aiResponse.recommendations.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {aiResponse.data_needed && aiResponse.data_needed.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-white font-semibold mb-2">Data Needed:</h4>
                      <ul className="list-disc list-inside text-gray-200">
                        {aiResponse.data_needed.map((data, idx) => (
                          <li key={idx}>{data}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {chatHistory.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-white mb-4">Chat History</h2>
                <div className="space-y-4">
                  {chatHistory.map((chat, idx) => (
                    <div key={idx} className="bg-white/10 rounded-lg p-4">
                      <p className="text-yellow-300 mb-2"><strong>Q:</strong> {chat.query}</p>
                      <p className="text-gray-300"><strong>A:</strong> {chat.response.response || chat.response}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* OMNI-GOVERNOR Tab */}
        {activeTab === 'omni' && (
          <div>
            <h1 className="text-4xl font-bold text-white mb-8">🧠 OMNI-GOVERNOR</h1>
            
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <button
                onClick={runOmniAnalysis}
                disabled={omniLoading}
                className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold text-white hover:opacity-90 disabled:opacity-50"
                data-testid="admin-omni-analyze"
              >
                {omniLoading ? '🧠 Analyzing System...' : '🚀 Run Full System Analysis'}
              </button>
              
              <div className="text-center">
                <p className="text-white text-sm mb-2">Or chat with OMNI directly:</p>
                <p className="text-gray-400 text-xs">Ask about upgrades, predictions, commands</p>
              </div>
            </div>

            {/* OMNI Chat Interface */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
              <h2 className="text-2xl font-bold text-white mb-4">💬 Chat with OMNI-GOVERNOR</h2>
              <form onSubmit={handleOmniChat} className="space-y-4">
                <textarea
                  value={omniChat}
                  onChange={(e) => setOmniChat(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 h-24"
                  placeholder="Commands: 'Analyze HealthOS performance', 'Predict if we add AI video feature', 'Suggest next upgrade', 'What happens if we improve EduOS?'"
                  data-testid="omni-chat-input"
                />
                <button
                  type="submit"
                  disabled={omniChatLoading}
                  className="px-8 py-3 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg font-semibold text-white hover:opacity-90 disabled:opacity-50"
                  data-testid="omni-chat-submit"
                >
                  {omniChatLoading ? '🧠 OMNI Thinking...' : '💬 Ask OMNI'}
                </button>
              </form>

              {omniChatResponse && (
                <div className="mt-6 bg-purple-500/20 border border-purple-500 rounded-lg p-6">
                  <h3 className="text-white font-bold mb-2">🧠 OMNI Response:</h3>
                  <p className="text-gray-200 whitespace-pre-wrap">
                    {typeof omniChatResponse === 'string' ? omniChatResponse : (omniChatResponse.response || omniChatResponse.prediction || JSON.stringify(omniChatResponse, null, 2))}
                  </p>
                  {omniChatResponse.predicted_outcome && (
                    <div className="mt-4 bg-green-500/20 border border-green-500 rounded-lg p-4">
                      <h4 className="text-white font-semibold mb-2">🔮 Predicted Outcome:</h4>
                      <p className="text-gray-200">{omniChatResponse.predicted_outcome}</p>
                    </div>
                  )}
                  {omniChatResponse.recommendations && omniChatResponse.recommendations.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-white font-semibold mb-2">💡 Recommendations:</h4>
                      <ul className="list-disc list-inside text-gray-200">
                        {omniChatResponse.recommendations.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* OMNI Chat History */}
            {omniChatHistory.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-4">💬 OMNI Chat History</h2>
                <div className="space-y-4">
                  {omniChatHistory.map((chat, idx) => (
                    <div key={idx} className="bg-white/10 rounded-lg p-4">
                      <p className="text-purple-300 mb-2"><strong>Admin:</strong> {chat.query}</p>
                      <p className="text-gray-300"><strong>OMNI:</strong> {typeof chat.response === 'string' ? chat.response : (chat.response.response || chat.response.prediction || 'See details above')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {omniAnalysis && (
              <div className="space-y-6">
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8">
                  <h2 className="text-2xl font-bold text-white mb-4">System Health</h2>
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="flex-1 h-8 bg-white/20 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${omniAnalysis.system_health_score > 80 ? 'bg-green-500' : omniAnalysis.system_health_score > 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${omniAnalysis.system_health_score}%` }}
                      />
                    </div>
                    <span className="text-4xl font-bold text-white">{omniAnalysis.system_health_score}/100</span>
                  </div>
                  <p className="text-gray-300">User Satisfaction: {omniAnalysis.user_satisfaction_score}/100</p>
                </div>

                {omniAnalysis.module_analysis && omniAnalysis.module_analysis.length > 0 && (
                  <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8">
                    <h2 className="text-2xl font-bold text-white mb-4">Module Performance</h2>
                    <div className="space-y-4">
                      {omniAnalysis.module_analysis.map((mod, idx) => (
                        <div key={idx} className="bg-white/10 rounded-lg p-4">
                          <h3 className="text-white font-bold mb-2">{mod.module} - {mod.health}</h3>
                          <p className="text-gray-300 text-sm">Avg Rating: {mod.avg_rating}/5</p>
                          {mod.recommendations && mod.recommendations.length > 0 && (
                            <ul className="mt-2 list-disc list-inside text-gray-300 text-sm">
                              {mod.recommendations.map((rec, i) => (
                                <li key={i}>{rec}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {omniAnalysis.improvement_recommendations && (
                  <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8">
                    <h2 className="text-2xl font-bold text-white mb-4">Improvement Recommendations</h2>
                    <div className="space-y-3">
                      {omniAnalysis.improvement_recommendations.map((rec, idx) => (
                        <div key={idx} className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg p-4 border border-purple-500">
                          <div className="flex justify-between items-start mb-2">
                            <h3 className="text-white font-semibold">{rec.action}</h3>
                            <span className={`px-3 py-1 rounded-full text-xs ${rec.priority === 'High' ? 'bg-red-500' : rec.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'} text-white`}>
                              {rec.priority}
                            </span>
                          </div>
                          <p className="text-gray-300 text-sm">Impact: {rec.impact} | Effort: {rec.effort}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Integrations Tab */}
        {activeTab === 'integrations' && (
          <div>
            <h1 className="text-4xl font-bold text-white mb-8">🔌 Third-Party Integrations</h1>
            
            <div className="bg-yellow-500/20 border border-yellow-500 rounded-lg p-6 mb-8">
              <p className="text-white">📋 Integration placeholders created. Add API keys in backend to activate:</p>
              <p className="text-gray-300 text-sm mt-2">File: /app/backend/integrations_config.py</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">💳 Payment Gateways</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>✅ Razorpay (India) - Ready to configure</li>
                  <li>✅ Stripe (International) - Ready to configure</li>
                  <li>✅ UPI - Via Razorpay</li>
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">💬 Communication</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>✅ WhatsApp Business API - Ready</li>
                  <li>✅ Telegram Bot - Ready</li>
                  <li>✅ SendGrid Email - Ready</li>
                  <li>✅ Twilio SMS/Voice - Ready</li>
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">🎬 Content & Analytics</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>✅ YouTube Data API - Ready</li>
                  <li>✅ Google Analytics 4 - Ready</li>
                  <li>✅ Google Tag Manager - Ready</li>
                  <li>✅ Google Workspace - Ready</li>
                </ul>
              </div>

              <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-4">📧 Support System</h3>
                <ul className="space-y-2 text-gray-300">
                  <li>✅ support@amartha.io - Active</li>
                  <li>✅ AI-powered responses - Active</li>
                  <li>✅ Multilingual support - Active</li>
                  <li>✅ Auto-escalation - Active</li>
                </ul>
              </div>
            </div>

            <div className="mt-8 bg-green-500/20 border border-green-500 rounded-lg p-6">
              <h3 className="text-white font-bold mb-2">✅ All Integration Code Ready!</h3>
              <p className="text-gray-300 text-sm">Just add your API keys to activate any integration. Modular architecture allows plug-and-play setup.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Module Placeholder (will be implemented in Phase 2)
const ModulePage = () => {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  
  // Route to specific module pages
  if (moduleId === 'healthos') return <HealthOS />;
  if (moduleId === 'eduos') return <EduOS />;
  if (moduleId === 'bizos') return <BizOS />;
  if (moduleId === 'creatixos') return <CreatixOS />;
  if (moduleId === 'cyberos') return <CyberOS />;
  if (moduleId === 'voiceos') return <VoiceOS />;
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center text-white">
        <h1 className="text-4xl font-bold mb-4" data-testid="module-page-title">{moduleId?.toUpperCase()}</h1>
        <p className="text-gray-300 mb-6">Module not found</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="px-6 py-3 bg-white/20 rounded-lg hover:bg-white/30 transition"
          data-testid="module-back-btn"
        >
          Back to Dashboard
        </button>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }
  
  return children;
};

// Main App Component
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <UserDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/module/:moduleId"
            element={
              <ProtectedRoute>
                <ModulePage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;