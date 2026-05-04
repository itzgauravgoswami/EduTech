import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { learningPathAPI } from '../api/api'

export default function LearningPath() {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    goal: '',
    days: ''
  })
  const [loading, setLoading] = useState(false)
  const [learningPath, setLearningPath] = useState(null)
  const [error, setError] = useState('')
  const [expandedTopic, setExpandedTopic] = useState(null)
  const [expandedResources, setExpandedResources] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    
    if (!formData.goal.trim()) {
      setError('Please enter your learning goal')
      return
    }

    if (!formData.days || parseInt(formData.days) < 1 || parseInt(formData.days) > 365) {
      setError('Days must be between 1 and 365')
      return
    }

    setLoading(true)
    try {
      const response = await learningPathAPI.generate({
        goal: formData.goal.trim(),
        days: parseInt(formData.days)
      })

      if (response.data.success) {
        setLearningPath(response.data.learningPath)
        setFormData({ goal: '', days: '' })
      } else {
        setError(response.data.message || 'Failed to generate learning path')
      }
    } catch (err) {
      console.error('Error:', err)
      setError(err.response?.data?.message || 'Error generating learning path. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const toggleTopic = (topicId) => {
    setExpandedTopic(expandedTopic === topicId ? null : topicId)
  }

  const toggleResources = (topicId) => {
    setExpandedResources(prev => ({
      ...prev,
      [topicId]: !prev[topicId]
    }))
  }

  const getResourceIcon = (type) => {
    const icons = {
      'course': '📚',
      'tutorial': '🎥',
      'article': '📄',
      'video': '🎬',
      'documentation': '📖'
    }
    return icons[type] || '🔗'
  }

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'beginner': 'bg-green-100 text-green-800',
      'intermediate': 'bg-yellow-100 text-yellow-800',
      'advanced': 'bg-red-100 text-red-800'
    }
    return colors[difficulty] || 'bg-gray-100 text-gray-800'
  }

  const pathExamples = [
    { name: 'Competitive Exams', duration: '6-12 months', icon: '🎯' },
    { name: 'Skill Development', duration: '3-6 months', icon: '🚀' },
    { name: 'Academic Excellence', duration: '1-2 years', icon: '🏆' },
    { name: 'Quick Learning', duration: '1-3 months', icon: '⚡' }
  ]

  if (learningPath) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <main className="flex-grow py-12 px-4 md:px-8">
          <div className="max-w-6xl mx-auto">
            {/* Back Button */}
            <button
              onClick={() => setLearningPath(null)}
              className="mb-6 flex items-center gap-2 text-orange-600 hover:text-orange-700 font-semibold transition-all"
            >
              <i className="fas fa-arrow-left"></i>
              Create New Path
            </button>

            {/* Results Header */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center">
                  <i className="fas fa-check text-3xl text-green-600"></i>
                </div>
                <div>
                  <h1 className="text-4xl font-bold text-gray-900">{learningPath.title}</h1>
                  <p className="text-gray-600 mt-1">{learningPath.summary}</p>
                </div>
              </div>
            </div>

            {/* Path Overview */}
            <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-2xl p-6 mb-8 border-2 border-orange-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-4xl font-bold text-orange-600">{learningPath.totalDays}</div>
                  <div className="text-gray-800 font-semibold">Total Days</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-orange-600">{learningPath.topics.length}</div>
                  <div className="text-gray-800 font-semibold">Topics to Cover</div>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-orange-600">
                    {learningPath.topics.reduce((sum, t) => sum + (t.resources?.length || 0), 0)}
                  </div>
                  <div className="text-gray-800 font-semibold">Resources</div>
                </div>
              </div>
            </div>

            {/* Tips */}
            {learningPath.tips && learningPath.tips.length > 0 && (
              <div className="bg-blue-50 rounded-2xl p-6 mb-8 border-2 border-blue-200">
                <h3 className="text-xl font-bold text-gray-900 mb-4">💡 Learning Tips</h3>
                <ul className="space-y-2">
                  {learningPath.tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="text-blue-600 font-bold text-lg mt-1">✓</span>
                      <span className="text-gray-700">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Topics List */}
            <div className="space-y-4 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">📚 Learning Topics</h2>
              
              {learningPath.topics.map((topic) => (
                <div key={topic.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border-2 border-gray-100">
                  {/* Topic Header */}
                  <button
                    onClick={() => toggleTopic(topic.id)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-all"
                  >
                    <div className="flex items-center gap-4 flex-1 text-left">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600 font-bold text-lg">
                        {topic.id}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-900">{topic.title}</h3>
                        <p className="text-sm text-gray-600">{topic.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 ml-4">
                      <div className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full font-semibold">
                        {topic.days} day{topic.days > 1 ? 's' : ''}
                      </div>
                      <i className={`fas fa-chevron-down text-gray-600 transition-transform ${expandedTopic === topic.id ? 'rotate-180' : ''}`}></i>
                    </div>
                  </button>

                  {/* Topic Content */}
                  {expandedTopic === topic.id && (
                    <div className="px-6 py-4 bg-gray-50 border-t-2 border-gray-100">
                      {/* Subtopics */}
                      {topic.subtopics && topic.subtopics.length > 0 && (
                        <div className="mb-6">
                          <h4 className="font-semibold text-gray-900 mb-3">Subtopics:</h4>
                          <div className="space-y-2">
                            {topic.subtopics.map((subtopic, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-gray-700">
                                <span className="text-blue-500">•</span>
                                {subtopic}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Resources Button */}
                      <button
                        onClick={() => toggleResources(topic.id)}
                        className="flex items-center gap-2 text-orange-600 hover:text-orange-700 font-semibold mb-4"
                      >
                        <i className={`fas fa-link transition-transform ${expandedResources[topic.id] ? 'rotate-90' : ''}`}></i>
                        Resources ({topic.resources?.length || 0})
                      </button>

                      {/* Resources List */}
                      {expandedResources[topic.id] && topic.resources && (
                        <div className="space-y-3">
                          {topic.resources.map((resource, idx) => (
                            <div key={idx} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-md transition-all">
                              <div className="flex items-start gap-4">
                                <div className="text-2xl">{getResourceIcon(resource.type)}</div>
                                <div className="flex-1">
                                  <h5 className="font-semibold text-gray-900">{resource.title}</h5>
                                  <p className="text-sm text-gray-600 mb-2">{resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}</p>
                                  {resource.estimatedTime && (
                                    <p className="text-xs text-gray-500 mb-2">⏱️ {resource.estimatedTime}</p>
                                  )}
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className={`text-xs px-2 py-1 rounded ${getDifficultyColor(resource.difficulty)}`}>
                                      {resource.difficulty.charAt(0).toUpperCase() + resource.difficulty.slice(1)}
                                    </span>
                                    {resource.url && (
                                      <a
                                        href={resource.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-orange-600 hover:text-orange-700 font-semibold text-sm inline-flex items-center gap-1"
                                      >
                                        Open Resource
                                        <i className="fas fa-external-link-alt text-xs"></i>
                                      </a>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <button
                onClick={() => setLearningPath(null)}
                className="flex-1 py-3 bg-orange-500 text-white rounded-lg font-semibold hover:bg-orange-600 transition-all flex items-center justify-center gap-2"
              >
                <i className="fas fa-plus"></i>
                Create Another Path
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 py-3 bg-gray-800 text-white rounded-lg font-semibold hover:bg-gray-900 transition-all flex items-center justify-center gap-2"
              >
                <i className="fas fa-home"></i>
                Back to Dashboard
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-grow py-12 px-4 md:px-8">
        <div className="max-w-4xl mx-auto mt-16">
          {/* Back Button */}
          <button
            onClick={() => navigate('/dashboard')}
            className="mb-6 flex items-center gap-2 text-orange-600 hover:text-orange-700 font-semibold transition-all"
          >
            <i className="fas fa-arrow-left"></i>
            Back to Dashboard
          </button>

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center">
                <i className="fas fa-road text-3xl text-orange-600"></i>
              </div>
              <div>
                <h1 className="text-4xl font-bold text-gray-900">Learning Path</h1>
                <p className="text-gray-600 mt-1">Create a personalized learning journey tailored to your goals</p>
              </div>
            </div>
          </div>

          {/* Path Examples */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {pathExamples.map((path, idx) => (
              <div key={idx} className="bg-white rounded-xl p-4 shadow-md border-2 border-green-200 text-center">
                <div className="text-4xl mb-2">{path.icon}</div>
                <h4 className="font-bold text-gray-900 mb-2">{path.name}</h4>
                <p className="text-sm text-gray-600">{path.duration}</p>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              <i className="fas fa-compass mr-3 text-orange-600"></i>
              Create Your Learning Path
            </h2>
            
            {error && (
              <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-lg flex items-center gap-3">
                <i className="fas fa-exclamation-circle text-lg"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Goal */}
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-2">
                  What exam or goal are you preparing for? <span className="text-red-500">*</span>
                </label>
                <textarea
                  name="goal"
                  value={formData.goal}
                  onChange={handleChange}
                  placeholder="e.g., Master Python Programming, Prepare for JEE Main, Learn Web Development, etc."
                  required
                  rows="4"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition-all text-base resize-none"
                />
              </div>

              {/* Days */}
              <div>
                <label className="block text-lg font-semibold text-gray-900 mb-2">
                  How many days do you have? <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                  <input
                    type="number"
                    name="days"
                    value={formData.days}
                    onChange={handleChange}
                    placeholder="e.g., 30, 90, 180"
                    required
                    min="1"
                    max="365"
                    className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-orange-500 focus:outline-none transition-all text-base"
                  />
                  <div className="flex items-center px-4 py-3 bg-blue-50 border-2 border-blue-200 rounded-lg">
                    <span className="text-gray-700 font-semibold">days</span>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mt-2">Time period must be between 1 and 365 days</p>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || !formData.goal.trim() || !formData.days}
                className="w-full py-3 bg-orange-500 text-white rounded-lg font-semibold text-lg hover:bg-orange-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner animate-spin"></i>
                    Generating Your Path...
                  </>
                ) : (
                  <>
                    <i className="fas fa-check"></i>
                    Generate Learning Path
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Benefits Section */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200">
              <div className="text-4xl mb-3 text-blue-600">📅</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Structured Timeline</h3>
              <p className="text-gray-700">Clear topics and milestones distributed across your available days</p>
            </div>
            <div className="bg-purple-50 rounded-2xl p-6 border-2 border-purple-200">
              <div className="text-4xl mb-3 text-purple-600">🎯</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">AI-Powered Paths</h3>
              <p className="text-gray-700">Customized learning plans created by advanced AI based on your goals</p>
            </div>
            <div className="bg-green-50 rounded-2xl p-6 border-2 border-green-200">
              <div className="text-4xl mb-3 text-green-600">🔗</div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Curated Resources</h3>
              <p className="text-gray-700">Direct links to quality learning materials for each topic</p>
            </div>
          </div>

          {/* How It Works */}
          <div className="mt-8 bg-orange-50 rounded-2xl p-6 border-2 border-orange-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">
              <i className="fas fa-lightbulb text-orange-600 mr-2"></i>
              How It Works
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="inline-block w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold mb-2">1</div>
                <p className="text-gray-800"><strong>Enter Your Goal</strong></p>
                <p className="text-sm text-gray-600 mt-1">Tell us what you want to learn</p>
              </div>
              <div className="text-center">
                <div className="inline-block w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold mb-2">2</div>
                <p className="text-gray-800"><strong>Set Timeline</strong></p>
                <p className="text-sm text-gray-600 mt-1">Specify how many days you have</p>
              </div>
              <div className="text-center">
                <div className="inline-block w-12 h-12 bg-orange-600 text-white rounded-full flex items-center justify-center font-bold mb-2">3</div>
                <p className="text-gray-800"><strong>Get Your Path</strong></p>
                <p className="text-sm text-gray-600 mt-1">AI generates topics & resources</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
