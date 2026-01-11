import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CyberOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    scan_target: '',
    scan_type: 'website'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/cyberos/scan`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Security scan failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black">
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 text-white hover:opacity-80">
            <span>←</span>
            <div className="flex items-center space-x-2">
              <div className="text-3xl">🔐</div>
              <span className="text-xl font-bold">CyberOS</span>
            </div>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">Security Shield</h1>
          <p className="text-gray-300 mb-8">AI-powered security scanning & threat detection</p>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white mb-2">Scan Type</label>
                <select
                  value={formData.scan_type}
                  onChange={(e) => setFormData({ ...formData, scan_type: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-gray-500"
                  data-testid="cyber-type-select"
                >
                  <option value="website">Website Security</option>
                  <option value="network">Network Scan</option>
                  <option value="app">Application Audit</option>
                  <option value="server">Server Security</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Target (URL, IP, or Domain)</label>
                <input
                  type="text"
                  required
                  value={formData.scan_target}
                  onChange={(e) => setFormData({ ...formData, scan_target: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  placeholder="example.com or 192.168.1.1"
                  data-testid="cyber-target-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                data-testid="cyber-scan-btn"
              >
                {loading ? '🔍 Scanning...' : '🔐 Start Security Scan'}
              </button>
            </form>
          </div>

          {result && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: Basic scan only. Upgrade for deep scan & auto-fix!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">🔒 Security Report</h2>

              {result.data.security_score !== undefined && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-3">Security Score</h3>
                  <div className="flex items-center space-x-4">
                    <div className="flex-1 h-6 bg-white/20 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${result.data.security_score > 70 ? 'bg-green-500' : result.data.security_score > 40 ? 'bg-yellow-500' : 'bg-red-500'}`}
                        style={{ width: `${result.data.security_score}%` }}
                      />
                    </div>
                    <span className="text-3xl font-bold text-white">{result.data.security_score}/100</span>
                  </div>
                </div>
              )}

              {result.data.risk_level && (
                <div className={`mb-6 px-4 py-3 rounded-lg ${result.data.risk_level === 'High' ? 'bg-red-500/20 border border-red-500 text-red-300' : result.data.risk_level === 'Medium' ? 'bg-yellow-500/20 border border-yellow-500 text-yellow-300' : 'bg-green-500/20 border border-green-500 text-green-300'}`}>
                  <p className="font-semibold">Risk Level: {result.data.risk_level}</p>
                </div>
              )}

              {result.data.vulnerabilities && result.data.vulnerabilities.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-4">⚠️ Vulnerabilities Found</h3>
                  <div className="space-y-3">
                    {result.data.vulnerabilities.map((vuln, idx) => (
                      <div key={idx} className="bg-red-500/10 border border-red-500/50 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-white font-semibold">{vuln.type}</p>
                          <span className={`px-3 py-1 rounded-full text-xs ${vuln.severity === 'Critical' ? 'bg-red-500' : vuln.severity === 'High' ? 'bg-orange-500' : 'bg-yellow-500'} text-white`}>
                            {vuln.severity}
                          </span>
                        </div>
                        <p className="text-gray-300 text-sm mb-2">{vuln.description}</p>
                        <p className="text-green-300 text-sm">Fix: {vuln.fix}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.data.recommendations && result.data.recommendations.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">✅ Recommendations</h3>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    {result.data.recommendations.map((rec, idx) => (
                      <li key={idx}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CyberOS;