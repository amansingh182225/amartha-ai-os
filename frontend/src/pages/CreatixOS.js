import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreatixOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [activeTab, setActiveTab] = useState('graphics'); // 'graphics' or 'video'
  const [graphicsForm, setGraphicsForm] = useState({
    content_type: 'thumbnail',
    description: '',
    style: 'modern'
  });
  const [videoForm, setVideoForm] = useState({
    video_script: '',
    video_style: 'professional',
    video_length: '1-2 minutes',
    target_audience: '',
    background_music: 'corporate'
  });

  const handleGraphicsSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/creatixos/generate`,
        graphicsForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult({ type: 'graphics', data: response.data });
    } catch (err) {
      alert(err.response?.data?.detail || 'Content generation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/mediaos/create-video`,
        videoForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult({ type: 'video', data: response.data });
    } catch (err) {
      alert(err.response?.data?.detail || 'Video creation failed');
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
          <h1 className="text-4xl font-bold text-white mb-4">Creative & Media Studio</h1>
          <p className="text-gray-300 mb-8">Graphics, Videos, Thumbnails - All-in-one AI Studio</p>

          {/* Tab Navigation */}
          <div className="flex space-x-4 mb-8">
            <button
              onClick={() => setActiveTab('graphics')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'graphics'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
              data-testid="creatix-graphics-tab"
            >
              🎨 Graphics & Design
            </button>
            <button
              onClick={() => setActiveTab('video')}
              className={`px-6 py-3 rounded-lg font-semibold transition ${
                activeTab === 'video'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
              data-testid="creatix-video-tab"
            >
              🎬 Video Creation
            </button>
          </div>

          {/* Graphics Form */}
          {activeTab === 'graphics' && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
              <form onSubmit={handleGraphicsSubmit} className="space-y-6">
                <div>
                  <label className="block text-white mb-2">Content Type</label>
                  <select
                    value={graphicsForm.content_type}
                    onChange={(e) => setGraphicsForm({ ...graphicsForm, content_type: e.target.value })}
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
                    value={graphicsForm.description}
                    onChange={(e) => setGraphicsForm({ ...graphicsForm, description: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-500 h-32"
                    placeholder="Describe what you want: colors, theme, text, emotions, etc."
                    data-testid="creatix-description-input"
                  />
                </div>

                <div>
                  <label className="block text-white mb-2">Style</label>
                  <select
                    value={graphicsForm.style}
                    onChange={(e) => setGraphicsForm({ ...graphicsForm, style: e.target.value })}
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
                  {loading ? '🎨 AI Creating...' : '✨ Generate Graphics'}
                </button>
              </form>
            </div>
          )}

          {/* Video Form */}
          {activeTab === 'video' && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
              <form onSubmit={handleVideoSubmit} className="space-y-6">
                <div className="bg-purple-500/20 border border-purple-500 rounded-lg p-4 mb-4">
                  <p className="text-white text-sm">🎬 AI will create: Images + Voiceover + Video + Thumbnail + Description</p>
                </div>

                <div>
                  <label className="block text-white mb-2">Video Script</label>
                  <textarea
                    required
                    value={videoForm.video_script}
                    onChange={(e) => setVideoForm({ ...videoForm, video_script: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 h-40"
                    placeholder="Write your video script here... AI will handle everything else!"
                    data-testid="creatix-video-script-input"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-white mb-2">Video Style</label>
                    <select
                      value={videoForm.video_style}
                      onChange={(e) => setVideoForm({ ...videoForm, video_style: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="professional">Professional</option>
                      <option value="casual">Casual & Fun</option>
                      <option value="educational">Educational</option>
                      <option value="cinematic">Cinematic</option>
                      <option value="vlog">Vlog Style</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white mb-2">Video Length</label>
                    <select
                      value={videoForm.video_length}
                      onChange={(e) => setVideoForm({ ...videoForm, video_length: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="30 seconds">30 seconds (Short)</option>
                      <option value="1-2 minutes">1-2 minutes (Medium)</option>
                      <option value="3-5 minutes">3-5 minutes (Long)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white mb-2">Background Music</label>
                    <select
                      value={videoForm.background_music}
                      onChange={(e) => setVideoForm({ ...videoForm, background_music: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="corporate">Corporate</option>
                      <option value="upbeat">Upbeat & Energetic</option>
                      <option value="calm">Calm & Relaxing</option>
                      <option value="epic">Epic & Dramatic</option>
                      <option value="none">No Music</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white mb-2">Target Audience</label>
                    <input
                      type="text"
                      required
                      value={videoForm.target_audience}
                      onChange={(e) => setVideoForm({ ...videoForm, target_audience: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Tech enthusiasts, students, etc."
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                  data-testid="creatix-video-create-btn"
                >
                  {loading ? '🎬 AI Creating Full Video...' : '✨ Create Complete Video'}
                </button>
              </form>
            </div>
          )}

          {/* Results */}
          {result && result.type === 'graphics' && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.data.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: Low-res preview only. Upgrade for high-resolution graphics!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">🎨 Your Creative Concept</h2>

              {result.data.data.concept && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">💡 Concept</h3>
                  <p className="text-gray-300">{result.data.data.concept}</p>
                </div>
              )}

              {result.data.data.visual_description && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">👁️ Visual Description</h3>
                  <p className="text-gray-300">{result.data.data.visual_description}</p>
                </div>
              )}

              {result.data.data.color_palette && result.data.data.color_palette.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white mb-2">🎨 Color Palette</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.data.data.color_palette.map((color, idx) => (
                      <div key={idx} className="px-4 py-2 bg-white/20 rounded-lg text-white">
                        {color}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {result && result.type === 'video' && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.data.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: Basic plan only. Upgrade for full video creation with rendering!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">🎬 Video Creation Complete</h2>

              <div className="bg-green-500/20 border border-green-500 rounded-lg p-4 mb-6">
                <p className="text-white">✅ Video creation process completed successfully!</p>
              </div>

              {result.data.data.video_plan && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">📋 Video Plan</h3>
                  <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.data.video_plan}</p>
                </div>
              )}

              {result.data.data.generated_images && result.data.data.generated_images.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">🖼️ Generated Images</h3>
                  <p className="text-gray-300">Created {result.data.data.generated_images.length} images for video</p>
                </div>
              )}

              {result.data.data.optimized_title && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">📌 Optimized Title</h3>
                  <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.data.optimized_title}</p>
                </div>
              )}

              {result.data.data.optimized_description && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">📝 Description</h3>
                  <p className="text-gray-300 bg-white/10 rounded-lg p-4 whitespace-pre-wrap">{result.data.data.optimized_description}</p>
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