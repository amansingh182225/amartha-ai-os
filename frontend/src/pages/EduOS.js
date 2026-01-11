import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const EduOS = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [formData, setFormData] = useState({
    subject: '',
    level: 'beginner',
    learning_goals: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API}/eduos/create-syllabus`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setResult(response.data);
    } catch (err) {
      alert(err.response?.data?.detail || 'Syllabus creation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-cyan-900 to-teal-900">
      <header className="bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-6 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/dashboard')} className="flex items-center space-x-3 text-white hover:opacity-80">
            <span>←</span>
            <div className="flex items-center space-x-2">
              <div className="text-3xl">📚</div>
              <span className="text-xl font-bold">EduOS</span>
            </div>
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-white mb-4">Universal Learning System</h1>
          <p className="text-gray-300 mb-8">Learn anything in any language with AI-powered personalized syllabus</p>

          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-white mb-2">What do you want to learn?</label>
                <input
                  type="text"
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  placeholder="Python Programming, Digital Marketing, Guitar, etc."
                  data-testid="eduos-subject-input"
                />
              </div>

              <div>
                <label className="block text-white mb-2">Your Current Level</label>
                <select
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  data-testid="eduos-level-select"
                >
                  <option value="beginner">Beginner (No prior knowledge)</option>
                  <option value="intermediate">Intermediate (Some basics)</option>
                  <option value="advanced">Advanced (Want to master)</option>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Learning Goals</label>
                <textarea
                  required
                  value={formData.learning_goals}
                  onChange={(e) => setFormData({ ...formData, learning_goals: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 h-24"
                  placeholder="What do you want to achieve? Job, hobby, certification, etc."
                  data-testid="eduos-goals-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg font-semibold text-white hover:opacity-90 transition disabled:opacity-50"
                data-testid="eduos-create-btn"
              >
                {loading ? '🧠 AI Creating Syllabus...' : '📚 Create Personalized Syllabus'}
              </button>
            </form>
          </div>

          {result && (
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
              {result.is_trial && (
                <div className="bg-yellow-500/20 border border-yellow-500 text-yellow-300 px-4 py-3 rounded-lg mb-6">
                  🎁 Trial: Showing first week only. Upgrade for complete 4-week syllabus!
                </div>
              )}

              <h2 className="text-2xl font-bold text-white mb-6">📖 Your Learning Path</h2>

              {result.data.syllabus && result.data.syllabus.length > 0 && (
                <div className="space-y-4">
                  {result.data.syllabus.map((week, idx) => (
                    <div key={idx} className="bg-white/10 rounded-lg p-6">
                      <h3 className="text-xl font-bold text-white mb-3">Week {week.week}: {week.topic}</h3>
                      {week.subtopics && (
                        <ul className="list-disc list-inside text-gray-300 space-y-1 mb-3">
                          {week.subtopics.map((sub, i) => (
                            <li key={i}>{sub}</li>
                          ))}
                        </ul>
                      )}
                      {week.learning_objectives && (
                        <div>
                          <p className="text-white font-semibold mb-2">Learning Objectives:</p>
                          <ul className="list-disc list-inside text-gray-300 space-y-1">
                            {week.learning_objectives.map((obj, i) => (
                              <li key={i}>{obj}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {result.data.career_path && (
                <div className="mt-6 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-lg p-6 border border-purple-500">
                  <h3 className="text-xl font-bold text-white mb-2">🎯 Career Path</h3>
                  <p className="text-gray-300">{result.data.career_path}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EduOS;