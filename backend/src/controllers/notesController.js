import { GoogleGenerativeAI } from '@google/generative-ai'
import { callGeminiAPIWithRetry } from '../utils/geminiAPI.js'

export const generateNotes = async (req, res) => {
  try {
    const { subject, topic, format, examPreparing, language } = req.body

    // Validate required fields
    if (!subject || !topic || !examPreparing) {
      return res.status(400).json({ message: 'Subject, topic, and exam are required' })
    }

    // Check API key - read from process.env at runtime
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY
    
    console.log('🔑 Checking Gemini API key...')
    
    if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === '') {
      console.error('❌ Gemini API key not found or empty in environment variables')
      return res.status(500).json({
        success: false,
        message: 'API configuration error',
        error: 'Gemini API key is not configured'
      })
    }

    // Initialize Gemini API
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY)

    // Build the prompt for Gemini API
    const prompt = `Generate comprehensive ${format} study notes for the following:

Subject: ${subject}
Topic: ${topic}
Exam: ${examPreparing}
Language: ${language === 'hinglish' ? 'Hinglish (mix of English and Hindi)' : 'English'}
Format: ${format === 'detailed' ? 'Detailed and comprehensive with examples' : 'Short and concise key points'}

Please provide well-structured notes in markdown format with:
- Clear headings and subheadings
- Key concepts and definitions
- Important formulas or facts (if applicable)
- Examples and explanations
- Summary or conclusion

Start with a brief overview and organize content logically.`

    console.log('📝 Calling Gemini API with retry logic...')
    
    // Call Gemini API with retry logic
    const generatedText = await callGeminiAPIWithRetry(genAI, prompt, 3, 2000)

    console.log('✅ Notes generated successfully')

    res.status(200).json({
      success: true,
      message: 'Notes generated successfully',
      notes: generatedText,
      metadata: {
        subject,
        topic,
        examPreparing,
        format,
        language,
        generatedAt: new Date()
      }
    })
  } catch (error) {
    console.error('❌ Error generating notes:')
    console.error('Error message:', error.message)
    
    // Determine appropriate status code
    let statusCode = 500
    let message = 'Failed to generate notes'
    
    if (error.message?.includes('compromised')) {
      statusCode = 401
      message = 'API key error. Please use a fresh API key.'
    } else if (error.message?.includes('All 3 attempts failed')) {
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
