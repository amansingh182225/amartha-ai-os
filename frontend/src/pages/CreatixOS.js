import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreatixOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    content_type: 'thumbnail',
    description: '',
    style: 'modern'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/creatixos/generate`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Content generation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-pink-900 to-red-900">
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 text-white hover:opacity-80">
            <span>←</span>
            <div className="flex items-center space-x-2">
              <div className="text-3xl">🎨</div>
              <span className="text-xl font-bold">CreatixOS</span>
            </div>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">Creative AI Studio</h1>
          <p className="text-gray-300 mb-8">Generate stunning graphics, thumbnails & creative content</p>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white mb-2">Content Type</label>
                <select
                  value={formData.content_type}
                  onChange={(e) => setFormData({ ...formData, content_type: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                  data-testid="creatix-type-select"
                >
                  <option value="thumbnail">YouTube Thumbnail</option>
                  <option value="social_post">Social Media Post</option>
                  <option value="banner">Website Banner</option>
                  <option value="logo">Logo Design</option>
                  <option value="infographic">Infographic</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Describe Your Vision</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 h-32"
                  placeholder="Describe what you want: colors, theme, text, emotions, etc."
                  data-testid="creatix-description-input"
                />
              </div>

              <div>
                <label className="block text-white mb-2">Style</label>
                <select
                  value={formData.style}
                  onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-pink-500"
                  data-testid="creatix-style-select"
                >
                  <option value="modern">Modern & Minimalist</option>
                  <option value="bold">Bold & Vibrant</option>
                  <option value="professional">Professional</option>
                  <option value="playful">Playful & Fun</option>
                  <option value="elegant">Elegant & Classy</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                data-testid="creatix-generate-btn"
              >
                {loading ? '🎨 AI Creating...' : '✨ Generate Creative Content'}
              </button>
            </form>
          </div>

          {result && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: Low-res preview only. Upgrade for high-resolution graphics!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">🎨 Your Creative Concept</h2>

              {result.data.concept && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">💡 Concept</h3>
                  <p className="text-gray-300">{result.data.concept}</p>
                </div>
              )}

              {result.data.visual_description && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">👁️ Visual Description</h3>
                  <p className="text-gray-300">{result.data.visual_description}</p>
                </div>
              )}

              {result.data.color_palette && result.data.color_palette.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">🎨 Color Palette</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.data.color_palette.map((color, idx) => (
                      <div key={idx} className="px-4 py-2 bg-white/20 rounded-lg text-white">
                        {color}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.data.typography && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">🔤 Typography</h3>
                  <p className="text-gray-300">{result.data.typography}</p>
                </div>
              )}

              {result.data.cta_suggestions && result.data.cta_suggestions.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">📣 Call-to-Action Ideas</h3>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    {result.data.cta_suggestions.map((cta, idx) => (
                      <li key={idx}>{cta}</li>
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

export default CreatixOS;