import React, { useState, useEffect } from 'react';
import './Chatbot.css';
import faqs from './faqs.json';
import ExerciseCard from './ExerciseCard';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  useEffect(() => {
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputValue(transcript);
      setIsListening(false);
      handleSendMessage(transcript);
    };
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
  }, []);

  const toggleChat = () => {
    setIsOpen(!isOpen);
    if (!isOpen) {
      const greeting = 'Hello! How can I help you today?';
      setMessages([{ text: greeting, sender: 'bot' }]);
      speak(greeting);
    }
  };

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    speechSynthesis.speak(utterance);
  };

  const handleInputChange = (e) => {
    setInputValue(e.target.value);
  };

  const handleSendMessage = async (messageText) => {
    const text = messageText || inputValue;
    if (text.trim() === '') return;

    const newMessages = [...messages, { text, sender: 'user' }];
    setMessages(newMessages);
    if (!messageText) {
      setInputValue('');
    }

    const faq = faqs.faqs.find(f => text.toLowerCase().includes(f.question.toLowerCase()));

    if (faq) {
      setTimeout(() => {
        setMessages([...newMessages, { text: faq.answer, sender: 'bot' }]);
        speak(faq.answer);
      }, 500);
      return;
    }

    if (!isOnline) {
        const offlineMsg = "You appear to be offline. I can only answer basic questions right now.";
        setMessages([...newMessages, { text: offlineMsg, sender: 'bot' }]);
        speak(offlineMsg);
        return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();

      if(data.error){
        const errorMsg = "I'm having trouble connecting to my brain right now. Please try again later.";
        setMessages([...newMessages, { text: errorMsg, sender: 'bot' }]);
        speak(errorMsg);
        return;
      }

      const botResponse = data.reply || "I'm sorry, something went wrong.";
      setMessages([...newMessages, { text: botResponse, sender: 'bot' }]);
      speak(botResponse);
    } catch (error) {
      const errorMsg = "I'm having trouble connecting. Please try again later.";
      setMessages([...newMessages, { text: errorMsg, sender: 'bot' }]);
      speak(errorMsg);
    }
  };

  const handleListen = () => {
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
    setIsListening(!isListening);
  };

  return (
    <div>
      <div className="chatbot-avatar" onClick={toggleChat}>
        <img src="https://cdn-icons-png.flaticon.com/512/1698/1698535.png" alt="Chatbot Avatar" />
      </div>
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <h3>Physio Chatbot</h3>
            <div className={`status-indicator ${isOnline ? 'online' : 'offline'}`}></div>
            <button onClick={toggleChat} className="close-btn">X</button>
          </div>
          <div className="chat-body">
            {messages.map((msg, index) => (
              <div key={index} className={`chat-message ${msg.sender}`}>
                {msg.sender === 'bot' && msg.text.toLowerCase().includes('exercise') ? (
                  <ExerciseCard message={msg.text} />
                ) : (
                  <p>{msg.text}</p>
                )}
                {msg.sender === 'bot' && <button onClick={() => speak(msg.text)} className="speak-btn">🔊</button>}
              </div>
            ))}
          </div>
          <div className="chat-footer">
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyPress={e => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask a question..."
            />
            <button onClick={() => handleSendMessage()}>Send</button>
            <button onClick={handleListen} className={isListening ? 'listening' : ''}>🎤</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chatbot;
