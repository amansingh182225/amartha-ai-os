import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const BizOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    business_type: '',
    problem_description: '',
    goals: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/bizos/generate-strategy`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Strategy generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-emerald-900 to-teal-900">
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 text-white hover:opacity-80">
            <span>←</span>
            <div className="flex items-center space-x-2">
              <div className="text-3xl">💼</div>
              <span className="text-xl font-bold">BizOS</span>
            </div>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">Business Intelligence</h1>
          <p className="text-gray-300 mb-8">Get AI-powered business strategy for any industry</p>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white mb-2">Business Type</label>
                <input
                  type="text"
                  required
                  value={formData.business_type}
                  onChange={(e) => setFormData({ ...formData, business_type: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Gym, Restaurant, Real Estate, E-commerce, etc."
                  data-testid="bizos-type-input"
                />
              </div>

              <div>
                <label className="block text-white mb-2">Current Problem / Challenge</label>
                <textarea
                  required
                  value={formData.problem_description}
                  onChange={(e) => setFormData({ ...formData, problem_description: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 h-32"
                  placeholder="Describe your main business challenge: low sales, no customers, need marketing, etc."
                  data-testid="bizos-problem-input"
                />
              </div>

              <div>
                <label className="block text-white mb-2">Business Goals</label>
                <textarea
                  required
                  value={formData.goals}
                  onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 h-24"
                  placeholder="What do you want to achieve? Revenue target, customer growth, etc."
                  data-testid="bizos-goals-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-emerald-500 to-green-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                data-testid="bizos-generate-btn"
              >
                {loading ? '🧠 AI Analyzing Business...' : '💼 Generate Business Strategy'}
              </button>
            </form>
          </div>

          {result && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: Basic strategy only. Upgrade for CRM, sales scripts & complete plan!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">📊 Business Strategy</h2>

              {result.data.problem_analysis && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">🔍 Problem Analysis</h3>
                  <p className="text-gray-300">{result.data.problem_analysis}</p>
                </div>
              )}

              {result.data.business_strategy && result.data.business_strategy.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-4">📈 Action Plan</h3>
                  <div className="space-y-3">
                    {result.data.business_strategy.map((step, idx) => (
                      <div key={idx} className="bg-white/10 rounded-lg p-4">
                        <p className="text-white font-semibold mb-1">Step {step.step}: {step.action}</p>
                        <p className="text-gray-300 text-sm">Timeline: {step.timeline}</p>
                        {step.resources_needed && (
                          <p className="text-gray-400 text-sm mt-1">Resources: {step.resources_needed}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.data.revenue_ideas && result.data.revenue_ideas.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-4">💰 Revenue Ideas</h3>
                  <div className="space-y-3">
                    {result.data.revenue_ideas.map((idea, idx) => (
                      <div key={idx} className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg p-4 border border-green-500">
                        <p className="text-white font-semibold mb-1">{idea.idea}</p>
                        <p className="text-gray-300 text-sm">{idea.implementation}</p>
                        <p className="text-green-300 text-sm mt-1">Impact: {idea.expected_impact}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.data.target_audience && (
                <div className="bg-purple-500/20 rounded-lg p-6 border border-purple-500">
                  <h3 className="text-xl font-bold text-white mb-2">🎯 Target Audience</h3>
                  <p className="text-gray-300">{result.data.target_audience.demographics}</p>
                  {result.data.target_audience.value_proposition && (
                    <p className="text-white mt-2">Value Proposition: {result.data.target_audience.value_proposition}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BizOS;