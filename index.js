// AWS Bedrock API Client for Node.js
// Install the required packages: npm install @aws-sdk/client-bedrock-runtime dotenv

import dotenv from 'dotenv';
import readline from 'readline';
import { callBedrockAPI, callBedrockAPIWithHistory, generateImageWithBedrock } from './bedrock/bedrock-utility.js';

dotenv.config();

/**
 * Create a readline interface for user input
 * @returns {readline.Interface} - The readline interface
 */
function createReadlineInterface() {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

/**
 * Prompt user for input and return their response
 * @param {readline.Interface} rl - The readline interface
 * @param {string} prompt - The prompt message to display
 * @returns {Promise<string>} - The user's input
 */
function getUserInput(rl, prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
}

// Example usage
async function main() {
  const rl = createReadlineInterface();
  
  try {
    // Get user input for chat
    console.log('\n--- AWS Bedrock Chat Interface ---');
    const userPrompt = await getUserInput(rl, 'Enter your prompt: ');
    
    if (userPrompt.trim()) {
      console.log('\nCalling AWS Bedrock API...');
      const response = await callBedrockAPI(userPrompt);
      console.log('\nResponse:', response);
    } else {
      console.log('No prompt provided.');
    }
  } catch (error) {
    console.error('Error in main:', error);
    process.exit(1);
  } finally {
    rl.close();
  }
}

// Run the main function
main();

export { callBedrockAPI, callBedrockAPIWithHistory, generateImageWithBedrock };
