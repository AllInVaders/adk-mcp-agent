import { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I am your **ADK Integration Test** agent. I can help you list purchase orders, get order details, or escalate purchase orders. How can I help you today?'
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input;
    setInput('');
    setIsLoading(true);

    // Append user message
    setMessages(prev => [...prev, { role: 'user', content: userText }]);

    try {
      // Append assistant empty message placeholder for streaming
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      const response = await fetch(
        '/api/v1/projects/genai-demos-avr-2024/locations/us-central1/reasoningEngines/408994686032674816:streamQuery?alt=sse',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            input: {
              message: userText,
              user_id: 'demo_user'
            }
          })
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        console.error("Error response:", errText);
        throw new Error(`HTTP error! status: ${response.status}. Details: ${errText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let botResponse = '';
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        console.log("Raw chunk received:", chunk);
        buffer += chunk;

        let lineEndIndex;
        while ((lineEndIndex = buffer.indexOf('\n')) !== -1) {
          const line = buffer.slice(0, lineEndIndex).trim();
          buffer = buffer.slice(lineEndIndex + 1);

          if (line) {
            const cleaned = line.startsWith('data:') ? line.replace('data:', '').trim() : line;
            if (cleaned) {
              try {
                const parsed = JSON.parse(cleaned);
                const textVal = parsed.content?.parts?.[0]?.text || parsed.response || '';
                if (textVal) {
                  botResponse += textVal;
                  setMessages(prev => {
                    const next = [...prev];
                    next[next.length - 1].content = botResponse;
                    return next;
                  });
                }
              } catch {
                // Ignore parsing errors for empty or incomplete JSON lines
              }
            }
          }
        }
      }

      if (buffer.trim()) {
        const cleaned = buffer.startsWith('data:') ? buffer.replace('data:', '').trim() : buffer;
        try {
          const parsed = JSON.parse(cleaned);
          const textVal = parsed.content?.parts?.[0]?.text || parsed.response || '';
          if (textVal) {
            botResponse += textVal;
            setMessages(prev => {
              const next = [...prev];
              next[next.length - 1].content = botResponse;
              return next;
            });
          }
        } catch {
          // Ignore parsing errors for final incomplete buffer line
        }
      }
    } catch (error) {
      console.error('Error fetching stream:', error);
      setMessages(prev => {
        const next = [...prev];
        next[next.length - 1].content = `⚠️ **Error:** Failed to connect to the agent. Make sure you are authenticated via gcloud locally. Details: ${error.message}`;
        return next;
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Info Panel */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">ADK</div>
          <div className="brand-info">
            <h2>Antigravity Agent</h2>
            <span className="badge">GCP Connected</span>
          </div>
        </div>

        <div className="sidebar-section">
          <h3>Agent Information</h3>
          <div className="info-card">
            <div className="info-row">
              <span className="label">Name:</span>
              <span className="value font-mono">ADK Integration Test</span>
            </div>
            <div className="info-row">
              <span className="label">Engine ID:</span>
              <span className="value font-mono text-xs">408994686032674816</span>
            </div>
            <div className="info-row">
              <span className="label">Region:</span>
              <span className="value font-mono">us-central1</span>
            </div>
            <div className="info-row">
              <span className="label">Project:</span>
              <span className="value font-mono text-xs">genai-demos-avr-2024</span>
            </div>
          </div>
        </div>

        <div className="sidebar-section">
          <h3>Available Operations</h3>
          <ul className="operations-list">
            <li>
              <code>list_purchase_orders</code>
              <p>Lists all available POs in the system</p>
            </li>
            <li>
              <code>get_purchase_order_details</code>
              <p>Shows items, status, and value for a PO</p>
            </li>
            <li>
              <code>escalate_purchase_order</code>
              <p>Requests a reason and escalates a PO</p>
            </li>
          </ul>
        </div>

        <div className="sidebar-footer">
          <p>Local Auth Proxy active using gcloud credentials.</p>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="chat-area">
        <header className="chat-header">
          <div className="header-status">
            <span className="status-dot online"></span>
            <h2>ADK Integration Test</h2>
          </div>
          <button className="clear-btn" onClick={() => setMessages([
            {
              role: 'assistant',
              content: 'Conversation cleared. How can I help you today?'
            }
          ])}>
            Clear History
          </button>
        </header>

        <div className="messages-container">
          {messages.map((message, index) => (
            <div key={index} className={`message-wrapper ${message.role}`}>
              <div className="avatar">
                {message.role === 'user' ? 'U' : 'AI'}
              </div>
              <div className="message-bubble">
                <div className="message-content">
                  {message.content || (isLoading && index === messages.length - 1 ? (
                    <span className="typing-dots">
                      <span></span><span></span><span></span>
                    </span>
                  ) : '')}
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <footer className="chat-footer">
          <form className="input-form" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about purchase orders, list POs, or escalate one..."
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()} className="send-btn">
              {isLoading ? 'Streaming...' : 'Send'}
            </button>
          </form>
        </footer>
      </main>
    </div>
  );
}

export default App;
