/**
 * Translation Service
 * Currently using a mock implementation.
 * In production, this can be integrated with Google Translate API, 
 * LibreTranslate, or an LLM-based translation service.
 */

const mockTranslations = {
  'es': 'Hola amigo, ¿cómo estás?',
  'fr': 'Bonjour mon ami, comment vas-tu?',
  'de': 'Hallo mein Freund, wie geht es dir?',
  'np': 'नमस्ते साथी, तपाईलाई कस्तो छ?'
};

export const translateText = async (text, targetLanguage) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));

  // If text is "Hello friend, how are you?", return mock translation
  if (text.toLowerCase().includes('hello friend')) {
    return mockTranslations[targetLanguage.toLowerCase()] || `[Translated to ${targetLanguage}]: ${text}`;
  }

  // Fallback / Mock logic for other texts
  return `[Mock Translated to ${targetLanguage}]: ${text}`;
};
