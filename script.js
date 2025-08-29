// DOM elements
const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Add event listener for form submission
form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to chat
  appendMessage('user', userMessage);
  
  // Clear input field
  input.value = '';
  
  // Disable form while processing
  setFormDisabled(true);

  // Add temporary "Thinking..." message
  const thinkingMessage = appendMessage('bot', 'Thinking...');
  
  try {
    // Send request to backend
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [
          { role: 'user', content: userMessage }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    
    // Check if we have a valid result
    if (data && data.result) {
      // Replace thinking message with AI response
      updateMessage(thinkingMessage, data.result);
    } else {
      // No result in response
      updateMessage(thinkingMessage, 'Sorry, no response received.');
    }

  } catch (error) {
    console.error('Error sending message:', error);
    
    // Replace thinking message with error message
    updateMessage(thinkingMessage, 'Failed to get response from server.');
  } finally {
    // Re-enable form
    setFormDisabled(false);
    
    // Focus back on input for better UX
    input.focus();
  }
});

/**
 * Append a new message to the chat box
 * @param {string} sender - 'user' or 'bot'
 * @param {string} text - Message content
 * @returns {HTMLElement} The created message element
 */
function appendMessage(sender, text) {
  const messageDiv = document.createElement('div');
  messageDiv.classList.add('message', sender);
  messageDiv.textContent = text;
  
  chatBox.appendChild(messageDiv);
  
  // Auto-scroll to bottom
  chatBox.scrollTop = chatBox.scrollHeight;
  
  return messageDiv;
}

/**
 * Update an existing message's content
 * @param {HTMLElement} messageElement - The message element to update
 * @param {string} newText - New text content
 */
function updateMessage(messageElement, newText) {
  if (messageElement) {
    messageElement.textContent = newText;
    
    // Auto-scroll to bottom after update
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

/**
 * Enable or disable the form elements
 * @param {boolean} disabled - Whether to disable the form
 */
function setFormDisabled(disabled) {
  const submitButton = form.querySelector('button[type="submit"]');
  
  input.disabled = disabled;
  if (submitButton) {
    submitButton.disabled = disabled;
    submitButton.textContent = disabled ? 'Sending...' : 'Send';
  }
}

// Optional: Add Enter key support for better UX
input.addEventListener('keydown', function(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    form.dispatchEvent(new Event('submit'));
  }
});

// Optional: Focus on input when page loads
document.addEventListener('DOMContentLoaded', function() {
  input.focus();
});
