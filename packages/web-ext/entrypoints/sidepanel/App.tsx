import { useState } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import type { ExtractPageResponse } from '../../utils/extension-messages';
import './App.css';

function App() {
  const [page, setPage] = useState<ExtractPageResponse>();
  const [prompt, setPrompt] = useState('');
  const [statusText, setStatusText] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);

  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({
      api: 'http://127.0.0.1:4317/api/chat',
    }),
  });

  async function extractPage() {
    setIsExtracting(true);
    setStatusText('');

    try {
      const response = (await browser.runtime.sendMessage({
        type: 'EXTRACT_PAGE',
      })) as ExtractPageResponse;

      setPage(response);
      setStatusText('Page context extracted.');
    } catch (error) {
      setStatusText(error instanceof Error ? error.message : String(error));
    } finally {
      setIsExtracting(false);
    }
  }

  async function submitPrompt() {
    if (
      prompt.trim().length === 0 ||
      status === 'submitted' ||
      status === 'streaming'
    ) {
      return;
    }

    await sendMessage(
      {
        parts: [{ type: 'text', text: prompt }],
      },
      {
        body: {
          page:
            page == null
              ? undefined
              : {
                  title: page.snapshot.title,
                  url: page.snapshot.url,
                  markdown: page.markdown,
                },
        },
      },
    );

    setPrompt('');
  }

  const isGenerating = status === 'submitted' || status === 'streaming';

  return (
    <main className="app-shell">
      <header className="toolbar">
        <div>
          <h1>AI SDK Web Extension</h1>
          <p>{page?.snapshot.title ?? 'No page context loaded'}</p>
        </div>
        <button onClick={extractPage} disabled={isExtracting}>
          {isExtracting ? 'Extracting' : 'Extract'}
        </button>
      </header>

      {statusText.length > 0 ? (
        <p className="status-line">{statusText}</p>
      ) : null}

      <section className="panel">
        <div className="panel-header">
          <h2>Page Markdown</h2>
          <span>{page == null ? '0' : page.markdown.length} chars</span>
        </div>
        <textarea
          readOnly
          value={page?.markdown ?? ''}
          placeholder="Extract the current tab to convert its HTML into Markdown context."
        />
      </section>

      <section className="panel chat-panel">
        <div className="panel-header">
          <h2>Conversation</h2>
          <span>{status}</span>
        </div>

        <div className="messages">
          {messages.length === 0 ? (
            <p className="empty-state">Ask a local AI app about this page.</p>
          ) : (
            messages.map(message => (
              <article className={`message ${message.role}`} key={message.id}>
                <strong>{message.role === 'user' ? 'You' : 'AI'}</strong>
                <p>
                  {message.parts
                    .map(part => (part.type === 'text' ? part.text : ''))
                    .join('')}
                </p>
              </article>
            ))
          )}
        </div>

        {error != null ? <p className="error-line">{error.message}</p> : null}

        <div className="composer">
          <textarea
            value={prompt}
            onChange={event => setPrompt(event.target.value)}
            placeholder="Ask about the current page..."
          />
          <div className="actions">
            <button onClick={isGenerating ? stop : submitPrompt}>
              {isGenerating ? 'Stop' : 'Send'}
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
