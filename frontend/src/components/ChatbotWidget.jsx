import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, X, Send, Bot, Globe } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { API_URL } from '../api';


const ChatbotWidget = () => {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState([
    { text: "Hello! I am the College AI Assistant. How can I help you today?", isBot: true }
  ]);
  const [input, setInput] = useState("");

  // Hide chatbot on login page and show Official Website button instead
  if (location.pathname === '/login' || location.pathname === '/') {
    return (
      <a 
        href="https://rmkcet.ac.in" 
        target="_blank" 
        rel="noopener noreferrer"
        className="btn-primary"
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          borderRadius: '30px',
          padding: '12px 24px',
          boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4)',
          zIndex: 1000,
          textDecoration: 'none',
          color: 'white',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <Globe size={20} />
        Official Website
      </a>
    );
  }

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const currentInput = input;
    setMessages([...messages, { text: currentInput, isBot: false }]);
    setInput("");

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: currentInput, history: messages })
      });
      const data = await response.json();
      
      if (data.success) {
        setMessages(prev => [...prev, { text: data.reply, isBot: true }]);
      } else {
        setMessages(prev => [...prev, { text: "Sorry, I ran into an error processing that.", isBot: true }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { text: "Sorry, I am currently unable to reach the server.", isBot: true }]);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="btn-primary"
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          padding: 0,
          boxShadow: '0 8px 32px rgba(99, 102, 241, 0.4)',
          zIndex: 1000,
          display: isOpen ? 'none' : 'flex'
        }}
      >
        <MessageSquare size={28} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="glass-panel"
            style={{
              position: 'fixed',
              bottom: '2rem',
              right: '2rem',
              width: '350px',
              height: '500px',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 1000,
              overflow: 'hidden'
            }}
          >
            {/* Header */}
            <div style={{ 
              padding: '1rem', 
              background: 'linear-gradient(135deg, var(--primary), var(--accent))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTopLeftRadius: '15px',
              borderTopRightRadius: '15px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Bot size={24} color="white" />
                <h3 style={{ color: 'white', margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>College Assistant</h3>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', padding: '4px' }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Chat Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ 
                  alignSelf: msg.isBot ? 'flex-start' : 'flex-end',
                  maxWidth: '80%'
                }}>
                  <div style={{
                    background: msg.isBot ? 'rgba(255,255,255,0.1)' : 'var(--primary)',
                    padding: '10px 14px',
                    borderRadius: '16px',
                    borderBottomLeftRadius: msg.isBot ? '4px' : '16px',
                    borderBottomRightRadius: msg.isBot ? '16px' : '4px',
                    fontSize: '0.95rem',
                    lineHeight: '1.4'
                  }}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Input Area */}
            <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
              <form onSubmit={handleSend} style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  className="glass-input" 
                  placeholder="Ask a question..." 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  style={{ flex: 1, padding: '10px 14px', borderRadius: '20px' }}
                />
                <button type="submit" className="btn-primary" style={{ padding: '10px', borderRadius: '50%', minWidth: '42px', height: '42px' }}>
                  <Send size={18} />
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatbotWidget;
