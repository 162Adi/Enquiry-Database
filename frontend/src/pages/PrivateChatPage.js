import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import PrivateChat from '../components/PrivateChat';

const PrivateChatPage = () => {
    const { userId } = useParams();
    const [targetUser, setTargetUser] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get(`http://localhost:5000/api/follow/profile/${userId}`, config);
                setTargetUser(res.data.user);
            } catch (error) {
                console.error('Error fetching user:', error);
            }
        };
        fetchUser();
    }, [userId]);

    if (!targetUser) return <div>Loading...</div>;

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h2 style={{ color: '#00f0ff', marginBottom: '1rem' }}>Chat with {targetUser.username}</h2>
            <PrivateChat targetUserId={userId} />
        </div>
    );
};

export default PrivateChatPage;
