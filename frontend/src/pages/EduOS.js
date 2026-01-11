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
    student_type: 'school',
    grade_class: '10th',
    stream: 'science',
    subject: '',
    level: 'beginner',
    learning_goals: '',
    study_preference: 'exam_focused'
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
              <div className="bg-blue-500/20 border border-blue-500 rounded-lg p-4 mb-6">
                <h3 className="text-white font-semibold mb-3">👤 Student Verification</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-white mb-2 text-sm">Student Type</label>
                    <select
                      value={formData.student_type}
                      onChange={(e) => setFormData({ ...formData, student_type: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      data-testid="eduos-student-type"
                    >
                      <option value="school">School Student</option>
                      <option value="college">College Student</option>
                      <option value="professional">Professional</option>
                      <option value="hobby">Hobby Learner</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white mb-2 text-sm">Grade/Class</label>
                    <select
                      value={formData.grade_class}
                      onChange={(e) => setFormData({ ...formData, grade_class: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      data-testid="eduos-grade"
                    >
                      <option value="8th">8th Standard</option>
                      <option value="9th">9th Standard</option>
                      <option value="10th">10th Standard</option>
                      <option value="11th">11th Standard</option>
                      <option value="12th">12th Standard</option>
                      <option value="undergraduate">Undergraduate</option>
                      <option value="postgraduate">Postgraduate</option>
                      <option value="working">Working Professional</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white mb-2 text-sm">Stream/Field</label>
                    <select
                      value={formData.stream}
                      onChange={(e) => setFormData({ ...formData, stream: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      data-testid="eduos-stream"
                    >
                      <option value="science">Science (PCM/PCB)</option>
                      <option value="commerce">Commerce</option>
                      <option value="arts">Arts/Humanities</option>
                      <option value="computer_science">Computer Science/IT</option>
                      <option value="engineering">Engineering</option>
                      <option value="medical">Medical/MBBS</option>
                      <option value="business">Business/Management</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-white mb-2 text-sm">Study Focus</label>
                    <select
                      value={formData.study_preference}
                      onChange={(e) => setFormData({ ...formData, study_preference: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                      data-testid="eduos-focus"
                    >
                      <option value="exam_focused">Exam/Competitive Focused</option>
                      <option value="concept_building">Concept Building</option>
                      <option value="practical">Practical/Projects</option>
                      <option value="mixed">Mixed Approach</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-white mb-2">What do you want to learn?</label>
                <select
                  required
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  data-testid="eduos-subject-select"
                >
                  <option value="">-- Select Subject --</option>
                  <optgroup label="📚 School Subjects">
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="Biology">Biology</option>
                    <option value="English">English</option>
                    <option value="Hindi">Hindi</option>
                    <option value="Social Science">Social Science</option>
                    <option value="Accountancy">Accountancy</option>
                    <option value="Economics">Economics</option>
                    <option value="Business Studies">Business Studies</option>
                  </optgroup>
                  <optgroup label="🎓 Competitive Exams">
                    <option value="JEE Preparation">JEE (Engineering)</option>
                    <option value="NEET Preparation">NEET (Medical)</option>
                    <option value="UPSC Preparation">UPSC Civil Services</option>
                    <option value="SSC Preparation">SSC (Staff Selection)</option>
                    <option value="Banking Exams">Banking Exams (IBPS/SBI)</option>
                    <option value="CAT Preparation">CAT (MBA)</option>
                    <option value="GATE Preparation">GATE (Engineering)</option>
                  </optgroup>
                  <optgroup label="💻 Technology">
                    <option value="Python Programming">Python Programming</option>
                    <option value="Java Programming">Java Programming</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Machine Learning">Machine Learning</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Mobile App Development">Mobile App Development</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                  </optgroup>
                  <optgroup label="🎨 Creative & Skills">
                    <option value="Graphic Design">Graphic Design</option>
                    <option value="Digital Marketing">Digital Marketing</option>
                    <option value="Content Writing">Content Writing</option>
                    <option value="Video Editing">Video Editing</option>
                    <option value="Photography">Photography</option>
                    <option value="Music">Music</option>
                  </optgroup>
                  <optgroup label="🌍 Languages">
                    <option value="English Speaking">English Speaking</option>
                    <option value="Spanish">Spanish</option>
                    <option value="French">French</option>
                    <option value="German">German</option>
                    <option value="Japanese">Japanese</option>
                    <option value="Chinese">Chinese (Mandarin)</option>
                  </optgroup>
                  <optgroup label="📊 Business & Finance">
                    <option value="Stock Market">Stock Market & Trading</option>
                    <option value="Personal Finance">Personal Finance</option>
                    <option value="Excel & Data Analysis">Excel & Data Analysis</option>
                    <option value="Business Management">Business Management</option>
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="block text-white mb-2">Learning Goals</label>
                <textarea
                  required
                  value={formData.learning_goals}
                  onChange={(e) => setFormData({ ...formData, learning_goals: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 h-24"
                  placeholder="What do you want to achieve? Job, exam, hobby, certification, etc."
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