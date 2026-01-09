import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import FollowButton from '../components/FollowButton';

const MessageButton = ({ targetUserId }) => {
    const [canChat, setCanChat] = useState(false);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };
                const res = await axios.get(`http://localhost:5000/api/follow/status/${targetUserId}`, config);
                // Mutual follow = accepted status AND isFollowingMe
                if (res.data.status === 'accepted' && res.data.isFollowingMe) {
                    setCanChat(true);
                }
            } catch (err) { console.error(err); }
        };
        checkStatus();
    }, [targetUserId]);

    if (!canChat) {
        return (
            <button
                className="btn-primary"
                disabled
                style={{ opacity: 0.5, cursor: 'not-allowed', borderColor: '#555', color: '#888' }}
                title="Both users must follow each other to chat"
            >
                Message (Locked)
            </button>
        );
    }

    return (
        <Link to={`/chat/${targetUserId}`} className="btn-primary" style={{ textDecoration: 'none', borderColor: '#00f0ff', color: '#00f0ff' }}>
            Message
        </Link>
    );
};

const Profile = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const [profileUser, setProfileUser] = useState(null);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const isOwnProfile = user && (user._id === id || user.id === id);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { headers: { Authorization: `Bearer ${token}` } };

                // Fetch User Details
                const userRes = await axios.get(`http://localhost:5000/api/follow/profile/${id}`, config);
                setProfileUser(userRes.data.user);

                if (user) {
                    // Always fetch pending requests for ME to check against visited profile
                    const requestsRes = await axios.get('http://localhost:5000/api/follow/requests/pending', config);
                    setRequests(requestsRes.data.requests);
                }

                setLoading(false);
            } catch (error) {
                console.error('Error fetching profile:', error);
                setLoading(false);
            }
        };
        fetchProfile();
    }, [id, user]);

    const handleAction = async (requestId, action) => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };
            await axios.put(`http://localhost:5000/api/follow/${action}/${requestId}`, {}, config);
            // Remove from list
            setRequests(requests.filter(req => req._id !== requestId));
        } catch (error) {
            console.error(`Error ${action} request:`, error);
        }
    };

    if (loading) return <div>Loading...</div>;
    if (!profileUser) return <div>User not found</div>;

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <div
                    style={{
                        width: '100px',
                        height: '100px',
                        borderRadius: '50%',
                        background: '#2a2a40',
                        margin: '0 auto 1rem',
                        border: '2px solid #00f0ff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        color: '#e0e0ff'
                    }}
                >
                    {profileUser.username[0].toUpperCase()}
                </div>
                <h2 style={{ color: '#00f0ff' }}>{profileUser.username}</h2>
                <p style={{ color: '#a0a0b0' }}>{profileUser.email}</p>

                {!isOwnProfile && (
                    <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>

                        {/* Check if THIS user has requested to follow ME */}
                        {requests.some(req => req.sender._id === id || req.sender === id) ? (
                            <div style={{ marginBottom: '10px', padding: '10px', background: '#1a1a2e', borderRadius: '8px', border: '1px solid #00f0ff' }}>
                                <p style={{ color: '#00f0ff', marginBottom: '5px' }}>This user wants to follow you</p>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button
                                        onClick={() => handleAction(requests.find(req => req.sender._id === id || req.sender === id)._id, 'accept')}
                                        className="btn-primary"
                                        style={{ backgroundColor: '#00ffaa22', borderColor: '#00ffaa', color: '#00ffaa', padding: '5px 15px' }}
                                    >
                                        Accept
                                    </button>
                                    <button
                                        onClick={() => handleAction(requests.find(req => req.sender._id === id || req.sender === id)._id, 'reject')}
                                        className="btn-primary"
                                        style={{ backgroundColor: '#ff005522', borderColor: '#ff0055', color: '#ff0055', padding: '5px 15px' }}
                                    >
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', gap: '10px' }}>
                                <FollowButton targetUserId={id} />
                                <MessageButton targetUserId={id} />
                            </div>
                        )}
                    </div>
                )}
            </div>

            {isOwnProfile && (
                <div className="card" style={{ marginTop: '20px' }}>
                    <h3 style={{ borderBottom: '1px solid #2a2a40', paddingBottom: '1rem', color: '#00f0ff' }}>Pending Requests ({requests.length})</h3>
                    {requests.length === 0 ? (
                        <p style={{ color: '#888', marginTop: '1rem' }}>No pending follow requests.</p>
                    ) : (
                        <div style={{ marginTop: '1rem' }}>
                            {requests.map(req => (
                                <div key={req._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', borderBottom: '1px solid #2a2a40', background: '#1a1a2e', marginBottom: '10px', borderRadius: '8px' }}>
                                    <span style={{ color: '#e0e0ff', fontSize: '1.1rem' }}>
                                        <span style={{ color: '#00f0ff', fontWeight: 'bold' }}>{req.sender.username}</span> wants to follow you
                                    </span>
                                    <div>
                                        <button
                                            onClick={() => handleAction(req._id, 'accept')}
                                            className="btn-primary"
                                            style={{ marginRight: '10px', backgroundColor: '#00ffaa22', borderColor: '#00ffaa', color: '#00ffaa' }}
                                        >
                                            Accept
                                        </button>
                                        <button
                                            onClick={() => handleAction(req._id, 'reject')}
                                            className="btn-primary"
                                            style={{ backgroundColor: '#ff005522', borderColor: '#ff0055', color: '#ff0055' }}
                                        >
                                            Reject
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Profile;
