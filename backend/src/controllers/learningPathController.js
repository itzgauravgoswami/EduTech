import { GoogleGenerativeAI } from '@google/generative-ai'
import { callGeminiAPIWithRetry } from '../utils/geminiAPI.js'

export const generateLearningPath = async (req, res) => {
  try {
    const { goal, days } = req.body

    // Validate required fields
    if (!goal || !days) {
      return res.status(400).json({ message: 'Goal and days are required' })
    }

    // Validate days
    if (isNaN(days) || days < 1 || days > 365) {
      return res.status(400).json({ message: 'Days must be between 1 and 365' })
    }

    // Check API key
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY

    console.log('🔑 Checking Gemini API key for Learning Path...')
    if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === '') {
      console.error('❌ Gemini API key not found or empty')
      return res.status(500).json({
        success: false,
        message: 'API configuration error',
        error: 'Gemini API key is not configured'
      })
    }

    // Initialize Gemini API
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)

    console.log('💭 Generating learning path with Gemini (with retry)...')

    const prompt = `You are an expert learning path designer. Create a detailed, structured learning path for the following goal:

Goal: ${goal}
Total Days Available: ${days}

Please provide a JSON response (and ONLY JSON, no markdown, no explanation) with the following structure:
{
  "title": "Path title based on the goal",
  "totalDays": ${days},
  "topics": [
    {
      "id": 1,
      "title": "Topic title",
      "description": "Brief description of what will be learned",
      "days": number (how many days to spend on this topic),
      "subtopics": ["subtopic1", "subtopic2"],
      "resources": [
        {
          "title": "Resource title",
          "type": "course|tutorial|article|video|documentation",
          "url": "actual working URL",
          "difficulty": "beginner|intermediate|advanced",
          "estimatedTime": "duration in hours"
        }
      ]
    }
  ],
  "summary": "Overall summary of the learning path",
  "tips": ["tip1", "tip2", "tip3"]
}

Requirements:
1. Distribute topics to fit EXACTLY within ${days} days
2. Create 5-10 main topics
3. For each topic, provide 3-5 real resources with actual working URLs
4. Include free resources when possible
5. Ensure realistic time estimates
6. Provide a mix of learning formats (videos, articles, courses, tutorials)
7. Make sure resources are from reputable sources (Udemy, Coursera, YouTube, MDN, official docs, etc.)
8. Return ONLY valid JSON, no other text or markdown

Generate the learning path now:`

    const responseText = await callGeminiAPIWithRetry(genAI, prompt, 4, 3000)

    // Remove markdown code blocks if present
    let cleanedResponse = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '')

    console.log('✅ Gemini response received')

    // Parse the JSON response
    let learningPath
    try {
      learningPath = JSON.parse(cleanedResponse)
    } catch (parseError) {
      console.error('❌ Failed to parse response:', cleanedResponse.substring(0, 200))
      return res.status(500).json({
        success: false,
        message: 'Error parsing learning path data',
        error: parseError.message
      })
    }

    // Validate the response structure
    if (!learningPath.topics || !Array.isArray(learningPath.topics)) {
      return res.status(500).json({
        success: false,
        message: 'Invalid learning path structure'
      })
    }

    // Calculate total days to ensure it doesn't exceed requested days
    const totalDaysInPath = learningPath.topics.reduce((sum, topic) => sum + (topic.days || 0), 0)
    if (totalDaysInPath > days) {
      // Adjust days proportionally
      const ratio = days / totalDaysInPath
      learningPath.topics.forEach(topic => {
        topic.days = Math.max(1, Math.round(topic.days * ratio))
      })
    }

    res.json({
      success: true,
      learningPath,
      generatedAt: new Date()
    })

  } catch (error) {
    console.error('❌ Learning Path Generation Error:', error.message)
    
    let statusCode = 500
    let message = 'Error generating learning path'
    
    if (error.message?.includes('compromised')) {
      statusCode = 401
      message = 'API key error. Please use a fresh API key.'
    } else if (error.message?.includes('All 4 attempts failed')) {
      statusCode = 503
      message = 'Service temporarily unavailable. Please try again in a few moments.'
    }
    
    res.status(statusCode).json({
      success: false,
      message,
      error: error.message
    })
  }
}
