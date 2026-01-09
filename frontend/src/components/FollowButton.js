import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FollowButton = ({ targetUserId }) => {
    const [status, setStatus] = useState('none'); // none, pending, accepted, rejected
    const [requestId, setRequestId] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get(
                    `http://localhost:5000/api/follow/status/${targetUserId}`,
                    config
                );
                setStatus(res.data.status);
                setRequestId(res.data.requestId);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching follow status:', error);
                setLoading(false);
            }
        };
        fetchStatus();
    }, [targetUserId]);

    const handleFollow = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            const res = await axios.post(
                'http://localhost:5000/api/follow/request',
                { receiverId: targetUserId },
                config
            );
            setStatus('pending');
            setRequestId(res.data.request._id);
        } catch (error) {
            alert(error.response?.data?.message || 'Error sending request');
        }
    };

    if (loading) return <span>...</span>;

    if (status === 'accepted') {
        return (
            <button className="btn-primary" disabled style={{ opacity: 0.7, borderColor: '#00ffaa', color: '#00ffaa' }}>
                ✓ Following
            </button>
        );
    }

    if (status === 'pending') {
        return (
            <button className="btn-primary" disabled style={{ opacity: 0.7 }}>
                Requested
            </button>
        );
    }

    return (
        <button className="btn-primary" onClick={handleFollow}>
            Follow
        </button>
    );
};

export default FollowButton;
