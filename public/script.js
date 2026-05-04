// Chat application - Vanilla JavaScript
// Manages conversation history and handles API communication

// Store conversation history
let conversationHistory = [];

// DOM Elements
const chatForm = document.getElementById('chat-form');
const userInput = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Constants
const API_ENDPOINT = '/api/chat';
const THINKING_MESSAGE = 'Thinking...';
const ERROR_MESSAGE = 'Sorry, no response received.';
const SERVER_ERROR_MESSAGE = 'Failed to get response from server.';

/**
 * Add a message to the chat box
 * @param {string} role - 'user' or 'bot'
 * @param {string} text - Message content
 * @param {string} id - Optional unique ID for the message element
 * @returns {HTMLElement} The created message element
 */
function addMessageToUI(role, text, id = '') {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}-message`;
  if (id) {
    messageDiv.id = id;
  }
  messageDiv.innerHTML = "<div class='message bot'>" + text + "</div>";
  chatBox.appendChild(messageDiv);
  
  // Auto-scroll to bottom
  chatBox.scrollTop = chatBox.scrollHeight;
  
  return messageDiv;
}

/**
 * Update an existing message in the chat box
 * @param {string} messageId - The ID of the message element to update
 * @param {string} newText - New message content
 */
function updateMessage(messageId, newText) {
  const messageElement = document.getElementById(messageId);
  if (messageElement) {
    messageElement.innerHTML = "<div class='message bot'>" + newText + "</div>";
    // Auto-scroll to bottom
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

/**
 * Build the request payload for the API
 * @returns {object} Formatted conversation payload
 */
function buildRequestPayload() {
  return {
    conversation: conversationHistory
  };
}

/**
 * Send message to the backend API
 * @param {string} userMessage - User's message text
 * @returns {Promise<string>} The AI response or error message
 */
async function sendMessageToAPI(userMessage) {
  try {
    // Add user message to conversation history
    conversationHistory.push({
      role: 'user',
      text: userMessage
    });

    // Prepare request payload
    const payload = buildRequestPayload();

    // Send POST request to backend
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    // Check if response is OK
    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`);
    }

    // Parse JSON response
    const data = await response.json();

    // Validate response contains result
    if (!data.result) {
      return ERROR_MESSAGE;
    }

    // Add bot response to conversation history
    conversationHistory.push({
      role: 'model',
      text: data.result
    });

    return data.result;
  } catch (error) {
    console.error('API Error:', error);
    return SERVER_ERROR_MESSAGE;
  }
}

/**
 * Handle form submission
 * @param {Event} event - Form submit event
 */
async function handleFormSubmit(event) {
  event.preventDefault();

  // Get user input value
  const userMessage = userInput.value.trim();

  // Validate input
  if (!userMessage) {
    return;
  }

  // Clear input field
  userInput.value = '';

  // Add user message to chat box
  addMessageToUI('user', userMessage);

  // Generate unique ID for the thinking message
  const thinkingMessageId = `thinking-${Date.now()}`;

  // Show "Thinking..." message
  addMessageToUI('bot', THINKING_MESSAGE, thinkingMessageId);

  // Disable form while processing
  chatForm.querySelector('button').disabled = true;

  try {
    // Send message to API and get response
    const botResponse = await sendMessageToAPI(userMessage);

    // Update or replace the thinking message with the actual response
    updateMessage(thinkingMessageId, botResponse);
  } catch (error) {
    console.error('Unexpected error:', error);
    updateMessage(thinkingMessageId, SERVER_ERROR_MESSAGE);
  } finally {
    // Re-enable form
    chatForm.querySelector('button').disabled = false;
    userInput.focus();
  }
}

// Initialize event listeners
chatForm.addEventListener('submit', handleFormSubmit);

// Set focus on input field when page loads
document.addEventListener('DOMContentLoaded', () => {
  userInput.focus();
});
