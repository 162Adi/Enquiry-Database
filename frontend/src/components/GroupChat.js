import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import MessageReaction from './MessageReaction';

const GroupChat = ({ category }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [isMember, setIsMember] = useState(false);
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);

    const fetchMessages = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            const [msgRes, memberRes] = await Promise.all([
                axios.get(`http://localhost:5000/api/chat/group/${category}`, config),
                axios.get(`http://localhost:5000/api/chat/membership/${category}`, config)
            ]);

            setMessages(msgRes.data.messages);
            setIsMember(memberRes.data.isMember);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching chat:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
        // Poll for new messages every 5 seconds (Upgrade to socket.io later if needed)
        const interval = setInterval(fetchMessages, 5000);
        return () => clearInterval(interval);
    }, [category]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            await axios.post(
                `http://localhost:5000/api/chat/group/${category}`,
                { content: newMessage },
                config
            );

            setNewMessage('');
            fetchMessages();
        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
        }
    };

    return (
        <div className="card chat-card" style={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '10px', borderBottom: '1px solid #2a2a40', marginBottom: '10px' }}>
                <h3 style={{ margin: 0, color: '#00f0ff' }}>{category} Chat</h3>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                {loading ? (
                    <p>Loading chat...</p>
                ) : (
                    messages.map((msg) => (
                        <div
                            key={msg._id}
                            style={{
                                marginBottom: '10px',
                                textAlign: msg.sender._id === user._id ? 'right' : 'left',
                            }}
                        >
                            <div
                                style={{
                                    display: 'inline-block',
                                    backgroundColor: msg.sender._id === user._id ? '#00f0ff22' : '#2a2a40',
                                    padding: '8px 12px',
                                    borderRadius: '12px',
                                    maxWidth: '70%',
                                    border: msg.sender._id === user._id ? '1px solid #00f0ff' : 'none',
                                }}
                            >
                                <small style={{ color: '#00f0ff', display: 'block', fontSize: '0.7rem', marginBottom: '2px' }}>
                                    {msg.sender.username}
                                </small>
                                <span style={{ color: '#e0e0ff' }}>{msg.content}</span>
                                <MessageReaction message={msg} type="group" onReactionChange={fetchMessages} />
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            <div style={{ padding: '10px', borderTop: '1px solid #2a2a40' }}>
                <form onSubmit={handleSend} style={{ display: 'flex', gap: '10px' }}>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        style={{ flex: 1 }}
                    />
                    <button type="submit" className="btn-primary">Send</button>
                </form>
            </div>
        </div>
    );
};

export default GroupChat;
