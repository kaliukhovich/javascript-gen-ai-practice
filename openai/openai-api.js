// OpenAI API Methods
// This file contains all the methods for calling the OpenAI API

import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

// Initialize the OpenAI client
// The API key is read from environment variable OPENAI_API_KEY
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Create a chat completion using the OpenAI API
 * @param {string} userMessage - The user's message
 * @returns {Promise<string>} - The assistant's response
 */
export async function chatWithOpenAI(userMessage) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-5.2',
      messages: [
        {
          role: 'user',
          content: userMessage,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
    });

    // Extract and return the assistant's message
    return response.choices[0].message.content;
  } catch (error) {
    console.error('Error calling OpenAI API:', error.message);
    throw error;
  }
}

/**
 * Create a multi-turn conversation with the OpenAI API
 * @param {Array<{role: string, content: string}>} messages - Conversation history
 * @returns {Promise<string>} - The assistant's response
 */
export async function multiTurnChat(messages) {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-5.2',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error('Error calling OpenAI API:', error.message);
    throw error;
  }
}

/**
 * Generate an image using DALL-E
 * @param {string} prompt - The image description
 * @returns {Promise<string>} - The URL of the generated image
 */
export async function generateImage(prompt) {
  try {
    const response = await openai.images.generate({
      model: 'dall-e-3',
      prompt: prompt,
      n: 1,
      size: '1024x1024',
    });

    return response.data[0].url;
  } catch (error) {
    console.error('Error generating image:', error.message);
    throw error;
  }
}
