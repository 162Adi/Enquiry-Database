import React, { useState } from 'react';
import axios from 'axios';

const emojis = ['👍', '❤️', '😂', '😮', '😢', '😡'];

const MessageReaction = ({ message, type, onReactionChange }) => {
    const [showPicker, setShowPicker] = useState(false);

    const handleReact = async (emoji) => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.put(
                `http://localhost:5000/api/chat/react/${type}/${message._id}`,
                { emoji },
                config
            );
            setShowPicker(false);
            onReactionChange();
        } catch (error) {
            console.error('Reaction failed:', error);
        }
    };

    // Aggregate reactions
    const reactionCounts = message.reactions?.reduce((acc, curr) => {
        acc[curr.emoji] = (acc[curr.emoji] || 0) + 1;
        return acc;
    }, {}) || {};

    return (
        <div style={{ marginTop: '5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
            {Object.entries(reactionCounts).map(([emoji, count]) => (
                <span key={emoji} style={{ fontSize: '0.8rem', background: '#2a2a40', padding: '2px 5px', borderRadius: '10px', color: '#fff' }}>
                    {emoji} {count}
                </span>
            ))}

            <div style={{ position: 'relative' }}>
                <button
                    onClick={() => setShowPicker(!showPicker)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: '1rem', padding: 0 }}
                >
                    +
                </button>
                {showPicker && (
                    <div style={{
                        position: 'absolute',
                        bottom: '100%',
                        left: 0,
                        background: '#101025',
                        border: '1px solid #2a2a40',
                        borderRadius: '5px',
                        padding: '5px',
                        display: 'flex',
                        gap: '5px',
                        zIndex: 10
                    }}>
                        {emojis.map(emoji => (
                            <span
                                key={emoji}
                                onClick={() => handleReact(emoji)}
                                style={{ cursor: 'pointer', fontSize: '1.2rem' }}
                            >
                                {emoji}
                            </span>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MessageReaction;
