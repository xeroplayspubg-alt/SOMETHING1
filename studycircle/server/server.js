require('dotenv').config()

const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 4000

// simple health check
app.get('/ping', (req,res) => {
  res.json({ ok:true })
})

/**
Unified AI proxy
payload must be:
{
  type: "chat" | "flow" | "flashcards",
  payload: { ... } // pass-through payload
}

for type:"chat", payload MUST contain:
payload.messages = [{role, content}, ...]
*/
app.post('/api/ai', async (req,res) => {
  try {
    const { type, payload } = req.body

    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({ error: "GROQ_API_KEY missing on server" })
    }

    // we forward directly to Groq's OpenAI-compatible chat completions endpoint
    // model can be overridden with env GROQ_MODEL; default kept for convenience
    const groqModel = process.env.GROQ_MODEL || "llama3-70b-8192"
    const openaiRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: groqModel,
        messages: payload.messages
      })
    })

    if (!openaiRes.ok) {
      const text = await openaiRes.text()
      return res.status(openaiRes.status).send(text)
    }

    const data = await openaiRes.json()
    res.json(data)

  } catch(err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

// SSE streaming endpoint for Groq
// Clients can open an EventSource to /api/ai/stream and POST messages to it
app.post('/api/ai/stream', async (req, res) => {
  // sse headers
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')

  const { messages } = req.body || {}

  const groqKey = process.env.GROQ_API_KEY
  if (!groqKey) {
    res.write(`event: error\ndata: Missing GROQ_API_KEY env\n\n`)
    return res.end()
  }

  try {
    const groqModel = process.env.GROQ_MODEL || 'llama3-70b-8192'
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${groqKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: groqModel,
        stream: true,
        messages
      })
    })

    if (!response.ok) {
      const txt = await response.text()
      res.write(`event: error\ndata: ${JSON.stringify(txt)}\n\n`)
      return res.end()
    }

    // pipe chunks to UI as SSE data events
    for await (const chunk of response.body) {
      const text = chunk.toString()
      // send as SSE data
      // escape any leading/trailing newlines are kept by client
      res.write(`data: ${text}\n\n`)
    }

    // end token
    res.write(`event: done\ndata: [DONE]\n\n`)
    res.end()

  } catch(err) {
    res.write(`event: error\ndata: ${JSON.stringify(err.message)}\n\n`)
    res.end()
  }
})

app.listen(PORT, () => {
  console.log(`AI proxy server running on http://localhost:${PORT}`)
})
