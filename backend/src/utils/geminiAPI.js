// Utility function for handling Gemini API calls with retry logic
export const callGeminiAPIWithRetry = async (genAI, prompt, maxRetries = 3, initialDelay = 2000) => {
  let lastError
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      // Use gemini-2.5-flash for best performance
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
      
      console.log(`🔄 Gemini API attempt ${attempt + 1}/${maxRetries}...`)
      
      const result = await model.generateContent(prompt)
      const response = await result.response
      const responseText = response.text()
      
      console.log(`✅ Gemini API response received on attempt ${attempt + 1}`)
      return responseText
      
    } catch (error) {
      lastError = error
      const statusCode = error.message?.includes('503') ? 503 : 
                        error.message?.includes('429') ? 429 : 
                        error.message?.includes('500') ? 500 : null
      
      if ((statusCode === 503 || statusCode === 429 || statusCode === 500) && attempt < maxRetries - 1) {
        // Calculate exponential backoff delay
        const delay = initialDelay * Math.pow(2, attempt) + Math.random() * 1000
        console.log(`⏳ Service temporarily unavailable (${statusCode}). Retrying in ${Math.round(delay)}ms...`)
        
        // Wait before retrying
        await new Promise(resolve => setTimeout(resolve, delay))
      } else if (error.message?.includes('403') && error.message?.includes('leaked')) {
        // API key is compromised
        console.error('❌ API key compromised! Please generate a new one from https://aistudio.google.com/apikey')
        throw new Error('API key is compromised. Please update it.')
      } else {
        // Other errors, don't retry
        throw error
      }
    }
  }
  
  // All retries exhausted
  console.error(`❌ All ${maxRetries} attempts failed`)
  throw lastError || new Error('Failed to call Gemini API after all retries')
}
