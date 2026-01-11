import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const VoiceOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    call_purpose: 'sales',
    call_script_base: '',
    customer_name: '',
    customer_interest: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/voiceos/generate-script`,
        {
          call_purpose: formData.call_purpose,
          call_script_base: formData.call_script_base,
          customer_info: {
            name: formData.customer_name,
            interest: formData.customer_interest
          }
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Script generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-900 via-red-900 to-pink-900">
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 text-white hover:opacity-80">
            <span>←</span>
            <div className="flex items-center space-x-2">
              <div className="text-3xl">📞</div>
              <span className="text-xl font-bold">VoiceOS</span>
            </div>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">AI Voice System</h1>
          <p className="text-gray-300 mb-8">Generate professional call scripts & IVR flows</p>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white mb-2">Call Purpose</label>
                <select
                  value={formData.call_purpose}
                  onChange={(e) => setFormData({ ...formData, call_purpose: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-orange-500"
                  data-testid="voice-purpose-select"
                >
                  <option value="sales">Sales Call</option>
                  <option value="support">Customer Support</option>
                  <option value="followup">Follow-up Call</option>
                  <option value="reminder">Appointment Reminder</option>
                  <option value="survey">Customer Survey</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Base Script / Context</label>
                <textarea
                  required
                  value={formData.call_script_base}
                  onChange={(e) => setFormData({ ...formData, call_script_base: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500 h-24"
                  placeholder="What product/service are you calling about? What's the goal?"
                  data-testid="voice-script-input"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white mb-2">Customer Name (Optional)</label>
                  <input
                    type="text"
                    value={formData.customer_name}
                    onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="John Doe"
                    data-testid="voice-customer-input"
                  />
                </div>
                <div>
                  <label className="block text-white mb-2">Customer Interest</label>
                  <input
                    type="text"
                    value={formData.customer_interest}
                    onChange={(e) => setFormData({ ...formData, customer_interest: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Product, pricing, demo, etc."
                    data-testid="voice-interest-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                data-testid="voice-generate-btn"
              >
                {loading ? '🎙️ AI Generating...' : '📞 Generate Call Script'}
              </button>
            </form>
          </div>

          {result && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: 1 demo call only. Upgrade for unlimited AI calling!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">📞 Call Script</h2>

              {result.data.call_script && (
                <div className="space-y-6">
                  {result.data.call_script.opening && (
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">🎬 Opening</h3>
                      <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.call_script.opening}</p>
                    </div>
                  )}

                  {result.data.call_script.main_pitch && (
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">💼 Main Pitch</h3>
                      <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.call_script.main_pitch}</p>
                    </div>
                  )}

                  {result.data.call_script.handling_objections && result.data.call_script.handling_objections.length > 0 && (
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">🛡️ Handling Objections</h3>
                      <div className="space-y-3">
                        {result.data.call_script.handling_objections.map((obj, idx) => (
                          <div key={idx} className="bg-white/10 rounded-lg p-4">
                            <p className="text-yellow-300 font-semibold mb-1">Objection: {obj.objection}</p>
                            <p className="text-green-300">Response: {obj.response}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {result.data.call_script.closing && (
                    <div>
                      <h3 className="text-lg font-bold text-white mb-2">🎯 Closing</h3>
                      <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.call_script.closing}</p>
                    </div>
                  )}

                  {result.data.call_script.cta && (
                    <div className="bg-gradient-to-r from-orange-500/20 to-red-500/20 rounded-lg p-4 border border-orange-500">
                      <h3 className="text-lg font-bold text-white mb-2">📢 Call-to-Action</h3>
                      <p className="text-white">{result.data.call_script.cta}</p>
                    </div>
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

export default VoiceOS;