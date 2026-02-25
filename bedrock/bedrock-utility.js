// AWS Bedrock Utility
// This file contains utility functions for calling AWS Bedrock API

import {
  BedrockRuntimeClient,
  InvokeModelCommand,
} from '@aws-sdk/client-bedrock-runtime';

/**
 * Retry configuration
 */
const RETRY_CONFIG = {
  maxRetries: 3,
  initialDelayMs: 1000,
  maxDelayMs: 30000,
  backoffMultiplier: 2,
};

/**
 * Sleep for a specified number of milliseconds
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Check if an error is a rate limit error
 * @param {Error} error - The error to check
 * @returns {boolean} - True if it's a rate limit error
 */
function isRateLimitError(error) {
  const message = error.message?.toLowerCase() || '';
  const errorName = error.name?.toLowerCase() || '';
  
  return (
    message.includes('too many requests') ||
    message.includes('throttling') ||
    message.includes('throttled') ||
    errorName.includes('throttling') ||
    error.statusCode === 429
  );
}

/**
 * Retry a function with exponential backoff
 * @param {Function} fn - The async function to retry
 * @param {string} operationName - Name of the operation for logging
 * @returns {Promise} - The result from the function
 */
async function retryWithBackoff(fn, operationName = 'API call') {
  let lastError;
  let delay = RETRY_CONFIG.initialDelayMs;

  for (let attempt = 1; attempt <= RETRY_CONFIG.maxRetries; attempt++) {
    try {
      console.log(`${operationName} - Attempt ${attempt}/${RETRY_CONFIG.maxRetries}`);
      return await fn();
    } catch (error) {
      lastError = error;

      if (!isRateLimitError(error)) {
        // Not a rate limit error, throw immediately
        throw error;
      }

      if (attempt === RETRY_CONFIG.maxRetries) {
        // Last attempt, throw the error
        throw error;
      }

      // Calculate delay with exponential backoff
      const jitter = Math.random() * 0.1 * delay; // Add 10% jitter
      delay = Math.min(delay * RETRY_CONFIG.backoffMultiplier + jitter, RETRY_CONFIG.maxDelayMs);

      console.warn(
        `${operationName} rate limited. Retrying in ${Math.round(delay)}ms... (${error.message})`
      );
      await sleep(delay);
    }
  }

  throw lastError;
}

/**
 * Initialize and return a Bedrock Runtime client
 * Supports both IAM credentials and Bearer Token authentication
 * @returns {BedrockRuntimeClient} - Configured Bedrock client
 */
function initializeBedrockClient() {
  const config = {
    region: process.env.AWS_REGION || 'us-east-1',
  };

  // Check if using Bearer Token authentication
  if (process.env.AWS_BEARER_TOKEN_BEDROCK) {
    config.credentials = {
      accessKeyId: 'AKIA_BEARER_TOKEN', // Placeholder for bearer token
      secretAccessKey: process.env.AWS_BEARER_TOKEN_BEDROCK,
    };
  } else {
    // Use standard IAM credentials
    config.credentials = {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    };
  }

  return new BedrockRuntimeClient(config);
}

/**
 * Call AWS Bedrock API with a prompt
 * @param {string} userMessage - The user's message/prompt
 * @param {string} modelId - The model ID to use (optional, defaults to Claude 3 Sonnet)
 * @returns {Promise<string>} - The response from Bedrock
 */
export async function callBedrockAPI(
  userMessage,
  modelId = process.env.BEDROCK_MODEL_ID || 'anthropic.claude-3-sonnet-20240229-v1:0'
) {
  // Validate credentials - support both Bearer Token and IAM credentials
  if (!process.env.AWS_BEARER_TOKEN_BEDROCK && 
      (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY)) {
    throw new Error(
      'AWS credentials not configured. Please set either AWS_BEARER_TOKEN_BEDROCK or both AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.'
    );
  }

  return await retryWithBackoff(async () => {
    try {
      const bedrockClient = initializeBedrockClient();

      const payload = {
        messages: [
          {
            role: 'user',
            content: userMessage,
          },
        ],
        max_tokens: 1000,
        temperature: 0.7,
      };

      const command = new InvokeModelCommand({
        modelId: modelId,
        body: JSON.stringify(payload),
        contentType: 'application/json',
        accept: 'application/json',
      });

      const response = await bedrockClient.send(command);
      const responseBody = JSON.parse(
        new TextDecoder().decode(response.body)
      );

      // Extract the response text based on model type
      let responseText = '';
      if (responseBody.content && Array.isArray(responseBody.content)) {
        responseText = responseBody.content[0].text || '';
      } else if (responseBody.completion) {
        responseText = responseBody.completion;
      } else {
        responseText = JSON.stringify(responseBody);
      }

      return responseText;
    } catch (error) {
      console.error('Error calling Bedrock API:', error.message);
      throw error;
    }
  }, `Bedrock API call (${modelId})`);
}

/**
 * Call AWS Bedrock API with conversation history
 * @param {Array<{role: string, content: string}>} messages - Conversation history
 * @param {string} modelId - The model ID to use (optional, defaults to Claude 3 Sonnet)
 * @returns {Promise<string>} - The response from Bedrock
 */
export async function callBedrockAPIWithHistory(
  messages,
  modelId = process.env.BEDROCK_MODEL_ID || 'anthropic.claude-3-sonnet-20240229-v1:0'
) {
  // Validate credentials - support both Bearer Token and IAM credentials
  if (!process.env.AWS_BEARER_TOKEN_BEDROCK && 
      (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY)) {
    throw new Error(
      'AWS credentials not configured. Please set either AWS_BEARER_TOKEN_BEDROCK or both AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.'
    );
  }

  return await retryWithBackoff(async () => {
    try {
      const bedrockClient = initializeBedrockClient();

      const payload = {
        messages: messages,
        max_tokens: 1000,
        temperature: 0.7,
      };

      const command = new InvokeModelCommand({
        modelId: modelId,
        body: JSON.stringify(payload),
        contentType: 'application/json',
        accept: 'application/json',
      });

      const response = await bedrockClient.send(command);
      const responseBody = JSON.parse(
        new TextDecoder().decode(response.body)
      );

      // Extract the response text
      let responseText = '';
      if (responseBody.content && Array.isArray(responseBody.content)) {
        responseText = responseBody.content[0].text || '';
      } else if (responseBody.completion) {
        responseText = responseBody.completion;
      } else {
        responseText = JSON.stringify(responseBody);
      }

      return responseText;
    } catch (error) {
      console.error('Error calling Bedrock API:', error.message);
      throw error;
    }
  }, `Bedrock API call with history (${modelId})`);
}

/**
 * Generate an image using AWS Bedrock (Stable Diffusion)
 * @param {string} prompt - The image description
 * @returns {Promise<string>} - Base64 encoded image
 */
export async function generateImageWithBedrock(prompt) {
  // Validate credentials - support both Bearer Token and IAM credentials
  if (!process.env.AWS_BEARER_TOKEN_BEDROCK && 
      (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY)) {
    throw new Error(
      'AWS credentials not configured. Please set either AWS_BEARER_TOKEN_BEDROCK or both AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY environment variables.'
    );
  }

  return await retryWithBackoff(async () => {
    try {
      const bedrockClient = initializeBedrockClient();

      const payload = {
        text_prompts: [
          {
            text: prompt,
            weight: 1.0,
          },
        ],
        cfg_scale: 10,
        steps: 50,
        seed: 0,
      };

      const command = new InvokeModelCommand({
        modelId: 'stability.stable-diffusion-xl-v1',
        body: JSON.stringify(payload),
        contentType: 'application/json',
        accept: 'application/json',
      });

      const response = await bedrockClient.send(command);
      const responseBody = JSON.parse(
        new TextDecoder().decode(response.body)
      );

      // Return the base64 encoded image
      if (responseBody.result === 'success' && responseBody.artifacts) {
        return responseBody.artifacts[0].base64;
      } else {
        throw new Error('Image generation failed: ' + JSON.stringify(responseBody));
      }
    } catch (error) {
      console.error('Error generating image with Bedrock:', error.message);
      throw error;
    }
  }, 'Image generation API call');
}
