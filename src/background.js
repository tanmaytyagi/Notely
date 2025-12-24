// Background service worker: listens for the shortcut, asks the page for the
// selection, and returns a summary (mock unless an API key is provided).
const COMMAND = 'summarize-selection';
const OPENAI_API_KEY = ''; // Optional: drop your real API key here to use OpenAI.

const mockSummary = (text) => {
  if (!text) return 'No text selected.';
  const words = text.trim().split(/\s+/);
  const short = words.slice(0, 60).join(' ');
  return `Mock summary: ${short}${words.length > 60 ? '…' : ''}`;
};

const summarizeText = async (text) => {
  if (!text) return 'No text selected.';
  if (!OPENAI_API_KEY) return mockSummary(text);

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: `Summarize briefly:\n${text}` }],
        max_tokens: 120,
        temperature: 0.3,
      }),
    });

    const data = await response.json();
    return data?.choices?.[0]?.message?.content?.trim() || 'No summary returned.';
  } catch (error) {
    console.error('Summary failed', error);
    return 'Summary failed. Check network or API key.';
  }
};

const getActiveTab = async () => {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  return tab;
};

const requestSelection = async (tabId) => {
  try {
    const response = await chrome.tabs.sendMessage(tabId, { type: 'GET_SELECTION' });
    return response?.text || '';
  } catch (error) {
    console.warn('Could not read selection', error);
    return '';
  }
};

const sendSummary = async (tabId, payload) => {
  try {
    await chrome.tabs.sendMessage(tabId, payload);
  } catch (error) {
    console.warn('Could not deliver summary', error);
  }
};

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== COMMAND) return;

  const tab = await getActiveTab();
  if (!tab?.id) return;

  const selectedText = await requestSelection(tab.id);
  const summary = await summarizeText(selectedText);

  await sendSummary(tab.id, {
    type: 'SHOW_SUMMARY',
    summary,
    originalText: selectedText,
  });
});

