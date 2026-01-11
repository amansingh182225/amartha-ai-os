import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const MediaOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    video_script: '',
    video_style: 'professional',
    video_length: '1-2 minutes',
    target_audience: '',
    background_music: 'corporate'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/mediaos/create-video`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Optimization failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 text-white hover:opacity-80">
            <span>←</span>
            <div className="flex items-center space-x-2">
              <div className="text-3xl">🎬</div>
              <span className="text-xl font-bold">MediaOS</span>
            </div>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">AI Video Creator</h1>
          <p className="text-gray-300 mb-8">Full video creation: Script → Images → Voiceover → Video → Thumbnail → Description</p>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="bg-purple-500/20 border border-purple-500 rounded-lg p-4 mb-4">
                <p className="text-white text-sm">🎬 AI will create: Images + Voiceover + Video + Thumbnail + Description</p>
              </div>

              <div>
                <label className="block text-white mb-2">Video Script</label>
                <textarea
                  required
                  value={formData.video_script}
                  onChange={(e) => setFormData({ ...formData, video_script: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 h-40"
                  placeholder="Write your video script here... AI will handle everything else!"
                  data-testid="media-script-input"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-white mb-2">Video Style</label>
                  <select
                    value={formData.video_style}
                    onChange={(e) => setFormData({ ...formData, video_style: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    data-testid="media-style-select"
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
                    value={formData.video_length}
                    onChange={(e) => setFormData({ ...formData, video_length: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    data-testid="media-length-select"
                  >
                    <option value="30 seconds">30 seconds (Short)</option>
                    <option value="1-2 minutes">1-2 minutes (Medium)</option>
                    <option value="3-5 minutes">3-5 minutes (Long)</option>
                    <option value="5-10 minutes">5-10 minutes (Detailed)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-white mb-2">Background Music</label>
                  <select
                    value={formData.background_music}
                    onChange={(e) => setFormData({ ...formData, background_music: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                    data-testid="media-music-select"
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
                    value={formData.target_audience}
                    onChange={(e) => setFormData({ ...formData, target_audience: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="Tech enthusiasts, students, etc."
                    data-testid="media-audience-input"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                data-testid="media-create-btn"
              >
                {loading ? '🎬 AI Creating Full Video...' : '✨ Create Complete Video (AI Magic!)'}
              </button>
            </form>
          </div>

          {result && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: Basic optimization only. Upgrade for full automation & analytics!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">🎬 Video Creation Complete</h2>

              <div className="bg-green-500/20 border border-green-500 rounded-lg p-4 mb-6">
                <p className="text-white">✅ Video creation process completed successfully!</p>
              </div>

              {result.data.video_plan && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">📋 Video Plan</h3>
                  <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.video_plan}</p>
                </div>
              )}

              {result.data.generated_images && result.data.generated_images.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">🖼️ Generated Images</h3>
                  <p className="text-gray-300">Created {result.data.generated_images.length} images for video</p>
                </div>
              )}

              {result.data.voiceover && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">🎙️ Voiceover</h3>
                  <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.voiceover}</p>
                </div>
              )}

              {result.data.optimized_title && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">📌 Optimized Title</h3>
                  <p className="text-gray-300 bg-white/10 rounded-lg p-4">{result.data.optimized_title}</p>
                </div>
              )}

              {result.data.optimized_description && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">📝 Optimized Description</h3>
                  <p className="text-gray-300 bg-white/10 rounded-lg p-4 whitespace-pre-wrap">{result.data.optimized_description}</p>
                </div>
              )}

              {result.data.tags && result.data.tags.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">🏷️ Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.data.tags.map((tag, idx) => (
                      <span key={idx} className="px-3 py-1 bg-purple-500/30 rounded-full text-white text-sm">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {result.data.thumbnail_concepts && result.data.thumbnail_concepts.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">🖼️ Thumbnail Concepts</h3>
                  <div className="space-y-3">
                    {result.data.thumbnail_concepts.map((concept, idx) => (
                      <div key={idx} className="bg-white/10 rounded-lg p-4">
                        <p className="text-white font-semibold mb-2">{concept.concept}</p>
                        {concept.visual_elements && (
                          <p className="text-gray-300 text-sm">Elements: {concept.visual_elements.join(', ')}</p>
                        )}
                        {concept.text_overlay && (
                          <p className="text-yellow-300 text-sm">Text: "{concept.text_overlay}"</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.data.best_upload_time && (
                <div className="mb-6">
                  <h3 className="text-lg font-bold text-white mb-2">⏰ Best Upload Time</h3>
                  <p className="text-gray-300">{result.data.best_upload_time}</p>
                </div>
              )}

              {result.data.content_strategy && result.data.content_strategy.length > 0 && (
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">📊 Content Strategy</h3>
                  <ul className="list-disc list-inside text-gray-300 space-y-1">
                    {result.data.content_strategy.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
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

export default MediaOS;