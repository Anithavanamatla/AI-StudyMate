
import { useState } from 'react'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('Dashboard')

  // Chat states
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)

  // Summarizer states
  const [notes, setNotes] = useState('')
  const [summary, setSummary] = useState('')
  const [summarizing, setSummarizing] = useState(false)
  const [summaryError, setSummaryError] = useState('')

  // Quiz states
  const [topic, setTopic] = useState('')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizError, setQuizError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  // AI Chat
  const sendMessage = async () => {
    if (!message.trim() || loading) return

    const userMessage = message.trim()

    setMessages(prev => [
      ...prev,
      { text: userMessage, sender: 'user' }
    ])

    setMessage('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error)

      setMessages(prev => [
        ...prev,
        { text: data.reply, sender: 'ai' }
      ])
    } catch (error) {
      setMessages(prev => [
        ...prev,
        { text: error.message, sender: 'ai' }
      ])
    } finally {
      setLoading(false)
    }
  }

  // Notes Summarizer
  const summarizeNotes = async () => {
    if (!notes.trim() || summarizing) return

    setSummarizing(true)
    setSummary('')
    setSummaryError('')

    try {
      const response = await fetch('http://localhost:5000/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error)

      setSummary(data.summary)
    } catch (error) {
      setSummaryError(error.message)
    } finally {
      setSummarizing(false)
    }
  }

  // Generate Quiz
  const generateQuiz = async () => {
    if (!topic.trim() || quizLoading) return

    setQuizLoading(true)
    setQuizError('')
    setQuestions([])
    setAnswers({})
    setSubmitted(false)

    try {
      const response = await fetch('http://localhost:5000/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic })
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.error)

      if (!Array.isArray(data.questions) || data.questions.length === 0) {
        throw new Error('Invalid quiz response. Please try again.')
      }

      setQuestions(data.questions)
    } catch (error) {
      setQuizError(error.message || 'Unable to generate quiz.')
    } finally {
      setQuizLoading(false)
    }
  }

  // Calculate Score
  const score = questions.reduce((total, question, index) => {
    return total + (
      answers[index] === question.correctAnswer ? 1 : 0
    )
  }, 0)

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>📚 AI StudyMate</h2>

        <nav>
          {['Dashboard', 'AI Chat', 'Summarizer', 'Quiz Generator'].map(page => (
            <p
              key={page}
              className={activePage === page ? 'active' : ''}
              onClick={() => setActivePage(page)}
            >
              {page === 'Dashboard' && '🏠 '}
              {page === 'AI Chat' && '💬 '}
              {page === 'Summarizer' && '📝 '}
              {page === 'Quiz Generator' && '❓ '}
              {page}
            </p>
          ))}
        </nav>
      </aside>

      <main className="main-content">

        {/* Dashboard */}
        {activePage === 'Dashboard' && (
          <>
            <h1>Welcome to AI StudyMate 👋</h1>
            <p>Your personal AI-powered learning assistant.</p>

            <section className="cards">
              <div className="card">
                <h3>💬 AI Chat</h3>
                <p>Ask questions and understand topics easily.</p>
                <button onClick={() => setActivePage('AI Chat')}>
                  Start Chat
                </button>
              </div>

              <div className="card">
                <h3>📝 Summarizer</h3>
                <p>Convert lengthy notes into short summaries.</p>
                <button onClick={() => setActivePage('Summarizer')}>
                  Summarize Notes
                </button>
              </div>

              <div className="card">
                <h3>❓ Quiz Generator</h3>
                <p>Generate practice questions from any topic.</p>
                <button onClick={() => setActivePage('Quiz Generator')}>
                  Create Quiz
                </button>
              </div>
            </section>
          </>
        )}

        {/* AI Chat */}
        {activePage === 'AI Chat' && (
          <section className="chat-box">
            <h1>AI Study Chat 💬</h1>
            <p>Ask any study-related question.</p>

            <div className="chat-messages">
              {messages.length === 0 && (
                <p className="welcome">
                  Hello! What would you like to learn today?
                </p>
              )}

              {messages.map((item, index) => (
                <div
                  className={item.sender === 'user' ? 'user-message' : 'ai-message'}
                  key={index}
                >
                  {item.text}
                </div>
              ))}

              {loading && <p className="ai-message">Thinking...</p>}
            </div>

            <div className="chat-input">
              <input
                type="text"
                placeholder="Ask your study question..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
              />

              <button onClick={sendMessage} disabled={loading}>
                {loading ? 'Wait...' : 'Send'}
              </button>
            </div>
          </section>
        )}

        {/* Summarizer */}
        {activePage === 'Summarizer' && (
          <section className="chat-box">
            <h1>Notes Summarizer 📝</h1>
            <p>Paste your study notes and get a simple AI summary.</p>

            <textarea
              className="notes-input"
              placeholder="Paste your study notes here..."
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={10}
            />

            <button
              onClick={summarizeNotes}
              disabled={summarizing || !notes.trim()}
            >
              {summarizing ? 'Summarizing...' : 'Summarize Notes'}
            </button>

            {summaryError && (
              <p className="error-message">{summaryError}</p>
            )}

            {summary && (
              <div className="summary-result">
                <h2>AI Generated Summary ✨</h2>
                <p>{summary}</p>
              </div>
            )}
          </section>
        )}

        {/* Quiz Generator */}
        {activePage === 'Quiz Generator' && (
          <section className="chat-box">
            <h1>AI Quiz Generator ❓</h1>
            <p>Enter a topic and generate 5 practice questions.</p>

            <div className="chat-input">
              <input
                type="text"
                placeholder="Enter a topic (e.g. Java, DBMS)"
                value={topic}
                onChange={e => setTopic(e.target.value)}
                disabled={quizLoading}
              />

              <button
                onClick={generateQuiz}
                disabled={quizLoading || !topic.trim()}
              >
                {quizLoading ? 'Generating...' : 'Generate Quiz'}
              </button>
            </div>

            {quizError && (
              <p className="error-message">{quizError}</p>
            )}

            {questions.map((question, index) => (
              <div className="quiz-question" key={index}>
                <h3>
                  Q{index + 1}. {question.question}
                </h3>

                {question.options.map((option, optionIndex) => (
                  <label className="quiz-option" key={optionIndex}>
                    <input
                      type="radio"
                      name={`question-${index}`}
                      checked={answers[index] === optionIndex}
                      disabled={submitted}
                      onChange={() => setAnswers(prev => ({
                        ...prev,
                        [index]: optionIndex
                      }))}
                    />
                    {option}
                  </label>
                ))}

                {submitted && (
                  <div className="quiz-explanation">
                    <p>
                      <strong>
                        Correct Answer:
                      </strong>{' '}
                      {question.options[question.correctAnswer]}
                    </p>
                    <p>{question.explanation}</p>
                  </div>
                )}
              </div>
            ))}

            {questions.length > 0 && !submitted && (
              <button
                onClick={() => setSubmitted(true)}
                disabled={Object.keys(answers).length !== questions.length}
              >
                Submit Answers
              </button>
            )}

            {submitted && (
              <div className="summary-result">
                <h2>🎉 Your Quiz Result</h2>
                <h3>Score: {score} / {questions.length}</h3>
                <button onClick={generateQuiz}>
                  Try Another Quiz
                </button>
              </div>
            )}
          </section>
        )}

      </main>
    </div>
  )
}

export default App
