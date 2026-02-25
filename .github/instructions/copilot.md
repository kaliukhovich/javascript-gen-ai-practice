# Copilot Instructions for javascript-gen-ai-practice

## Project Overview
This is a JavaScript application that integrates with AWS Bedrock to provide AI-powered chat capabilities with support for retry logic and rate limit handling.

## Project Structure
```
/javascript-gen-ai-practice
├── .github/
│   └── instructions/
│       └── copilot.md               # This file
├── bedrock/
│   └── bedrock-utility.js          # AWS Bedrock API utilities with retry logic
├── openai/
│   └── openai-api.js               # OpenAI API utilities (alternative)
├── index.js                         # Main entry point
├── package.json                     # Project dependencies
├── .env                             # Environment variables (not committed)
├── .env.example                     # Environment variables template
├── .gitignore                       # Git ignore rules
└── README.md                        # Project documentation
```

## Key Features
- **AWS Bedrock Integration**: Call AWS Bedrock models (Claude, Llama, Mistral, Nova)
- **Bearer Token Authentication**: Support for AWS Bearer Token authentication
- **Retry Logic**: Automatic exponential backoff for rate-limited requests
- **Multi-turn Conversations**: Support for conversation history
- **Image Generation**: Generate images using Stable Diffusion
- **User Input**: Interactive CLI for prompting the AI

## Environment Setup
Required environment variables in `.env`:
```
AWS_BEARER_TOKEN_BEDROCK=your_token_here
AWS_REGION=us-east-1
BEDROCK_MODEL_ID=meta.llama2-70b-chat-v1
```

## Main Functions

### bedrock-utility.js
- `callBedrockAPI(userMessage, modelId)` - Single message API call with retry
- `callBedrockAPIWithHistory(messages, modelId)` - Multi-turn conversation with retry
- `generateImageWithBedrock(prompt)` - Image generation with retry
- `retryWithBackoff(fn, operationName)` - Retry utility for handling rate limits
- `isRateLimitError(error)` - Detect rate limit errors
- `sleep(ms)` - Sleep utility for backoff delays

### index.js
- Main entry point that handles user input and calls Bedrock API
- Uses readline for interactive CLI prompts
- Exports all Bedrock functions for external use
- Functions:
  - `createReadlineInterface()` - Creates readline interface
  - `getUserInput(rl, prompt)` - Prompts user for input
  - `main()` - Main application logic

## Development Guidelines

### When Working with API Calls
1. All API calls should use the retry logic in `bedrock-utility.js`
2. Handle rate limit errors gracefully with exponential backoff
3. Log API attempts and delays for debugging
4. Always validate credentials before making API calls
5. Use the `retryWithBackoff()` wrapper for any new API calls

### When Adding New Features
1. Add new functions to appropriate files (bedrock/ or openai/)
2. Export functions from their respective modules
3. Update imports in index.js if needed
4. Include proper JSDoc comments for all functions
5. Test retry logic with rate limit scenarios
6. Consider adding configuration options to environment variables

### Code Style
- Use async/await for asynchronous operations
- Include error handling with try-catch blocks
- Use meaningful variable and function names
- Add JSDoc comments for all exported functions
- Keep functions focused and modular
- Use const/let instead of var
- Prefer arrow functions for callbacks

### Error Handling
- Always wrap API calls in try-catch blocks
- Include descriptive error messages
- Log errors to console for debugging
- Re-throw errors after logging if needed
- Check for rate limit errors specifically (status 429)

### Testing
To test the application:
```bash
npm install
node index.js
```

Then enter your prompt when prompted.

#### Testing Retry Logic
- The application will automatically retry on rate limit (429) errors
- Watch the console for "Retrying in Xms..." messages
- Max 3 attempts with exponential backoff (1s → 2s → 4s, etc.)

## Retry Logic Configuration
Located in `bedrock/bedrock-utility.js`:
```javascript
const RETRY_CONFIG = {
  maxRetries: 3,              // Maximum number of retry attempts
  initialDelayMs: 1000,       // Initial delay in milliseconds
  maxDelayMs: 30000,          // Maximum delay cap
  backoffMultiplier: 2,       // Exponential backoff multiplier
};
```

To adjust retry behavior, modify `RETRY_CONFIG` in bedrock-utility.js.

## Troubleshooting

### "Too many requests" Error
- This is expected due to AWS Bedrock rate limits
- The retry logic will automatically retry with exponential backoff
- If it fails after 3 attempts, wait before trying again
- Consider increasing `maxRetries` or `maxDelayMs` if needed

### Credentials Error
- Ensure `.env` file exists with `AWS_BEARER_TOKEN_BEDROCK`
- Check that the token is valid and has Bedrock permissions
- Verify `AWS_REGION` is set correctly (default: us-east-1)
- Verify model ID exists in your AWS region

### Node Version Warning
- Update Node.js to an LTS version (v20 or later recommended)
- Current version 19.7.0 will be unsupported in January 2026

### Model Not Found
- Check if the model is available in your AWS region
- Verify the model ID spelling in `BEDROCK_MODEL_ID`
- Use only models supported by AWS Bedrock

## Security Notes
- Never commit `.env` file (already in .gitignore)
- Use `.env.example` as a template for new developers
- Rotate AWS credentials regularly
- Don't share Bearer tokens in code or version control
- Don't log sensitive information in production
- Keep AWS SDK updated for security patches

## Dependencies
- `@aws-sdk/client-bedrock-runtime` - AWS Bedrock SDK
- `dotenv` - Environment variable management

## Common Tasks

### Adding a New Bedrock Model
1. Update `BEDROCK_MODEL_ID` in `.env`
2. Ensure the model exists in your AWS region
3. Test with `node index.js`

### Adding Multi-turn Conversation Support
```javascript
const messages = [
  { role: 'user', content: 'First question' },
  { role: 'assistant', content: 'First answer' },
  { role: 'user', content: 'Follow-up question' }
];
const response = await callBedrockAPIWithHistory(messages);
```

### Adding Image Generation
```javascript
const imageBase64 = await generateImageWithBedrock('A beautiful sunset');
// Save or process the base64 encoded image
```

## Future Improvements
- Add support for streaming responses
- Implement conversation persistence (save to file/database)
- Add more model options with easy switching
- Create configuration file for retry settings
- Add logging and monitoring
- Implement cost tracking
- Add unit tests with Jest
- Create REST API wrapper
- Add support for different input formats (files, URLs)
- Implement caching for repeated prompts

## References
- [AWS Bedrock Documentation](https://docs.aws.amazon.com/bedrock/)
- [AWS SDK for JavaScript](https://docs.aws.amazon.com/sdk-for-javascript/)
- [Node.js Best Practices](https://nodejs.org/en/docs/guides/)
