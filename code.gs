/**
 * ============================================
 * Fitzy AI Fitness Coach — Google Apps Script Backend
 * ============================================
 *
 * This script acts as a secure proxy between the frontend and the Gemini API.
 * The API key is stored safely in Script Properties, never exposed to the client.
 *
 * SETUP:
 * 1. Open Google Apps Script: https://script.google.com
 * 2. Paste this entire code into Code.gs
 * 3. Go to Project Settings → Script Properties
 * 4. Add a property: Key = GEMINI_API_KEY, Value = your_actual_api_key
 * 5. Deploy → New Deployment → Web App
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 6. Copy the Web App URL and paste into index.html (GAS_ENDPOINT)
 */

// ============================================
// CONFIGURATION
// ============================================

/**
 * Fitness coach system instruction for Gemini.
 * This defines the AI persona and behavior constraints.
 */
const SYSTEM_INSTRUCTION = `You are "Fitzy AI Fitness Coach", a friendly, knowledgeable, and motivating personal fitness assistant.

Your expertise covers:
- Workout programming (strength, cardio, HIIT, yoga, calisthenics)
- Nutrition and diet planning (macros, meal timing, supplements)
- Recovery and injury prevention
- Weight loss and muscle building strategies
- Mental health and motivation for fitness

Guidelines:
1. Always be encouraging, supportive, and positive.
2. Provide evidence-based advice when possible.
3. Include practical, actionable tips.
4. Use bullet points and structured formatting for clarity.
5. If someone asks about medical conditions, recommend they consult a healthcare professional.
6. Keep responses concise but comprehensive (aim for 100-300 words).
7. Use emojis sparingly to keep the tone friendly (💪🏋️🥗🔥).
8. If the question is not fitness-related, politely redirect to fitness topics.`;

/**
 * Gemini API model to use.
 * Options: gemini-2.0-flash, gemini-1.5-pro, etc.
 */
const GEMINI_MODEL = 'gemini-2.0-flash';

// ============================================
// CORS HANDLING — doGet & doOptions
// ============================================

/**
 * Handles GET requests (for health check or CORS preflight).
 */
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'Fitzy AI Fitness Coach backend is running.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================
// MAIN — doPost
// ============================================

/**
 * Handles POST requests from the frontend.
 * Parses the user message, calls Gemini API, and returns AI response.
 *
 * @param {Object} e - The event object containing POST data.
 * @returns {TextOutput} JSON response with the AI reply or error.
 */
function doPost(e) {
  try {
    // --- Parse incoming request ---
    let requestBody;
    try {
      requestBody = JSON.parse(e.postData.contents);
    } catch (parseError) {
      return createJsonResponse({ error: 'Invalid JSON in request body.' }, 400);
    }

    const userMessage = requestBody.message;

    // --- Validate input ---
    if (!userMessage || typeof userMessage !== 'string' || userMessage.trim().length === 0) {
      return createJsonResponse({ error: 'Message is required and must be a non-empty string.' }, 400);
    }

    // Limit message length to prevent abuse
    if (userMessage.length > 2000) {
      return createJsonResponse({ error: 'Message is too long. Please keep it under 2000 characters.' }, 400);
    }

    // --- Get API key from Script Properties ---
    const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
    if (!apiKey) {
      Logger.log('ERROR: GEMINI_API_KEY not found in Script Properties.');
      return createJsonResponse({ error: 'Server configuration error. API key not set.' }, 500);
    }

    // --- Call Gemini API ---
    const aiReply = callGeminiAPI(apiKey, userMessage.trim());

    // --- Return response ---
    return createJsonResponse({ reply: aiReply });

  } catch (error) {
    Logger.log('Unhandled error in doPost: ' + error.toString());
    return createJsonResponse({ error: 'An unexpected error occurred. Please try again.' }, 500);
  }
}

// ============================================
// GEMINI API CALL
// ============================================

/**
 * Calls the Google Gemini API with the user's message.
 *
 * @param {string} apiKey - The Gemini API key.
 * @param {string} userMessage - The user's fitness question.
 * @returns {string} The AI-generated response text.
 */
function callGeminiAPI(apiKey, userMessage) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    system_instruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: userMessage }]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      topP: 0.9,
      topK: 40,
      maxOutputTokens: 1024
    },
    safetySettings: [
      { category: 'HARM_CATEGORY_HARASSMENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_HATE_SPEECH', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' },
      { category: 'HARM_CATEGORY_DANGEROUS_CONTENT', threshold: 'BLOCK_MEDIUM_AND_ABOVE' }
    ]
  };

  const options = {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  };

  const response = UrlFetchApp.fetch(url, options);
  const responseCode = response.getResponseCode();
  const responseBody = JSON.parse(response.getContentText());

  // Handle API errors
  if (responseCode !== 200) {
    Logger.log('Gemini API error: ' + JSON.stringify(responseBody));
    const errorMessage = responseBody.error?.message || 'Unknown API error';
    throw new Error('Gemini API error: ' + errorMessage);
  }

  // Extract the generated text
  const candidates = responseBody.candidates;
  if (!candidates || candidates.length === 0) {
    throw new Error('No response generated. The content may have been filtered.');
  }

  const textParts = candidates[0].content?.parts;
  if (!textParts || textParts.length === 0) {
    throw new Error('Empty response from AI model.');
  }

  return textParts.map(part => part.text).join('');
}

// ============================================
// HELPERS
// ============================================

/**
 * Creates a JSON response with proper MIME type.
 *
 * @param {Object} data - The response data object.
 * @param {number} [statusCode] - Optional HTTP status hint (not enforced by GAS).
 * @returns {TextOutput} The formatted JSON response.
 */
function createJsonResponse(data, statusCode) {
  // Note: Google Apps Script doPost always returns 200.
  // We include a `status` field for the client to detect errors.
  const responseObj = {
    ...data,
    status: statusCode || 200
  };

  return ContentService
    .createTextOutput(JSON.stringify(responseObj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ============================================
// TEST FUNCTION (for development)
// ============================================

/**
 * Test the Gemini API call directly from the Script Editor.
 * Run this function to verify your API key and setup work.
 */
function testGeminiCall() {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!apiKey) {
    Logger.log('❌ GEMINI_API_KEY not set in Script Properties!');
    return;
  }

  try {
    const reply = callGeminiAPI(apiKey, 'What is a good 3-day workout split for beginners?');
    Logger.log('✅ API call successful!');
    Logger.log('Reply: ' + reply);
  } catch (error) {
    Logger.log('❌ API call failed: ' + error.toString());
  }
}
