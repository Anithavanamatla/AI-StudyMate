
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
})

// Test backend
app.get('/', (req, res) => {
  res.send('AI StudyMate Backend is Running!')
})

// AI Chat API
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: 'Please enter a message.'
      })
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `You are a friendly study assistant. Explain concepts clearly to students using simple language.

Student question: ${message}`
    })

    res.json({
      reply: response.text
    })

  } catch (error) {
    console.error('Gemini API Error:', error.message)

    const isUnavailable =
      error.status === 503 ||
      error.message?.includes('503')

    res.status(isUnavailable ? 503 : 500).json({
      error: isUnavailable
        ? 'AI is temporarily busy. Please try again in a few seconds.'
        : 'Unable to generate a response. Please try again.'
    })
  }
})

// Notes Summarizer API
app.post('/api/summarize', async (req, res) => {
  try {
    const { notes } = req.body

    if (!notes || !notes.trim()) {
      return res.status(400).json({
        error: 'Please enter your notes.'
      })
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Summarize the following study notes in simple English.
      
Include:
1. Main points
2. Important concepts
3. Key takeaways

Keep the summary clear and easy for students to understand.

Notes:
${notes}`
    })

    res.json({
      summary: response.text
    })

  } catch (error) {
    console.error('Summarizer API Error:', error.message)

    res.status(500).json({
      error: 'Unable to summarize notes. Please try again.'
    })
  }
})

// Quiz Generator API
app.post('/api/quiz', async (req, res) => {
  try {
    const { topic } = req.body

    if (!topic || !topic.trim()) {
      return res.status(400).json({
        error: 'Please enter a topic.'
      })
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `Create 5 multiple-choice questions about "${topic}".

Return ONLY valid JSON in this exact format:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Short explanation"
    }
  ]
}

Rules:
- Generate exactly 5 questions.
- Each question must have 4 options.
- correctAnswer must be the zero-based index of the correct option (0, 1, 2, or 3).
- Keep questions suitable for students.
- Do not include Markdown or code fences.`
    })

    const text = response.text
    const cleanedText = text.replace(/```json|```/g, '').trim()
    const quiz = JSON.parse(cleanedText)

    res.json(quiz)

  } catch (error) {
    console.error('Quiz API Error:', error.message)

    res.status(500).json({
      error: 'Unable to generate quiz. Please try again.'
    })
  }
})

// Start server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`AI StudyMate server running on port ${PORT}`)
})
