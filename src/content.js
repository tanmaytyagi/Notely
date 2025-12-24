// Content script: returns selected text and renders the on-page summary box.
const SUMMARY_ID = 'notely-summary-box';
let summaryNode = null;

const ensureStyles = () => {
  if (document.getElementById('notely-summary-style')) return;

  const style = document.createElement('style');
  style.id = 'notely-summary-style';
  style.textContent = `
    #${SUMMARY_ID} {
      position: fixed;
      bottom: 20px;
      right: 20px;
      max-width: 360px;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      box-shadow: 0 18px 48px rgba(15, 23, 42, 0.18);
      padding: 14px;
      z-index: 2147483647;
      font-family: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
      line-height: 1.5;
      backdrop-filter: blur(2px);
      user-select: text;
    }
    #${SUMMARY_ID} .summary-title {
      font-weight: 700;
      font-size: 14px;
      margin-bottom: 6px;
      color: #0ea5e9;
    }
    #${SUMMARY_ID} .summary-body {
      font-size: 14px;
      white-space: pre-wrap;
    }
  `;
  document.head.appendChild(style);
};

const removeSummary = () => {
  if (summaryNode) {
    summaryNode.remove();
    summaryNode = null;
  }
  document.removeEventListener('mousedown', handleOutsideClick, true);
};

function handleOutsideClick(event) {
  if (summaryNode && !summaryNode.contains(event.target)) {
    removeSummary();
  }
}

const showSummary = (text) => {
  ensureStyles();
  removeSummary();

  summaryNode = document.createElement('div');
  summaryNode.id = SUMMARY_ID;

  const title = document.createElement('div');
  title.className = 'summary-title';
  title.textContent = 'Summary';

  const body = document.createElement('div');
  body.className = 'summary-body';
  body.textContent = text || 'No summary available.';

  summaryNode.appendChild(title);
  summaryNode.appendChild(body);
  document.body.appendChild(summaryNode);

  // Delay binding to avoid immediately catching the click that opens it.
  setTimeout(() => document.addEventListener('mousedown', handleOutsideClick, true), 0);
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'GET_SELECTION') {
    const selection = window.getSelection();
    sendResponse({ text: selection ? selection.toString() : '' });
    return;
  }

  if (message?.type === 'SHOW_SUMMARY') {
    showSummary(message.summary);
  }
});

