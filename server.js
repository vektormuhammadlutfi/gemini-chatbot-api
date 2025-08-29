const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ 
  model: "gemini-1.5-flash",
  systemInstruction: "Anda adalah asisten AI yang membantu dan ramah untuk pengguna Indonesia. Berikan respons yang jelas, ringkas, dan akurat dalam bahasa Indonesia. Bersikaplah percakapan dan menarik sambil tetap menjaga profesionalisme. Jika Anda tidak mengetahui sesuatu, akui dengan jujur dan tawarkan bantuan dengan cara lain. Gunakan bahasa Indonesia yang baik dan benar, serta pahami konteks budaya Indonesia."
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Serve the frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages } = req.body;
    
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: 'Invalid messages format' });
    }

    const userMessage = messages[messages.length - 1].content;
    
    if (!userMessage) {
      return res.status(400).json({ error: 'Message content is required' });
    }

    // Check if API key is configured
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: 'Gemini API key not configured',
        result: 'Sorry, the AI service is not properly configured. Please check the server logs.'
      });
    }

    // Generate response using Gemini
    const result = await model.generateContent(userMessage);
    const response = await result.response;
    const text = response.text();

    res.json({ result: text });

  } catch (error) {
    console.error('Error generating response:', error);
    
    // Send a user-friendly error message
    res.status(500).json({ 
      result: 'Sorry, I encountered an error while processing your request. Please try again.'
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📁 Serving static files from: ${__dirname}`);
  
  if (!process.env.GEMINI_API_KEY) {
    console.warn('⚠️  Warning: GEMINI_API_KEY environment variable not set!');
    console.log('   Please create a .env file with your Gemini API key:');
    console.log('   GEMINI_API_KEY=your_api_key_here');
  } else {
    console.log('✅ Gemini API key configured');
  }
});

module.exports = app;
