import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import GroupChat from '../components/GroupChat';

const GroupDetails = () => {
    const { category } = useParams();
    const [enquiries, setEnquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchEnquiries = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                };
                const res = await axios.get(
                    `http://localhost:5000/api/enquiries?category=${category}`,
                    config
                );
                setEnquiries(res.data.enquiries);
                setLoading(false);
            } catch (err) {
                setError('Failed to fetch group enquiries');
                setLoading(false);
            }
        };

        fetchEnquiries();
    }, [category]);

    if (loading) return <div className="text-center mt-5">Loading...</div>;
    if (error) return <div className="text-center mt-5 text-danger">{error}</div>;

    return (
        <div className="container" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h2 style={{ color: '#00f0ff', textTransform: 'uppercase' }}>{category} Group</h2>
                <Link to="/create-enquiry" className="btn-primary">
                    + New Enquiry
                </Link>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div className="enquiries-list">
                    {enquiries.length === 0 ? (
                        <p style={{ textAlign: 'center', color: '#888' }}>
                            No enquiries in this group yet. Be the first to post!
                        </p>
                    ) : (
                        enquiries.map((enquiry) => (
                            <div key={enquiry._id} className="card enquiry-card">
                                <h3 style={{ margin: '0 0 10px 0', color: '#e0e0ff' }}>{enquiry.title}</h3>
                                <p style={{ color: '#aaa', fontSize: '0.9rem', marginBottom: '15px' }}>
                                    Posted by <Link to={`/profile/${enquiry.createdBy._id}`} style={{ color: '#00f0ff' }}>{enquiry.createdBy.username}</Link> on{' '}
                                    {new Date(enquiry.createdAt).toLocaleDateString()}
                                </p>
                                <p style={{ color: '#d0d0e0' }}>{enquiry.description.substring(0, 150)}...</p>
                                <div style={{ marginTop: '15px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ display: 'flex', alignItems: 'center' }}>
                                        <button
                                            onClick={async () => {
                                                try {
                                                    const token = localStorage.getItem('token');
                                                    const config = { headers: { Authorization: `Bearer ${token}` } };
                                                    const res = await axios.put(`http://localhost:5000/api/enquiries/${enquiry._id}/like`, {}, config);
                                                    const updatedEnquiries = enquiries.map(e =>
                                                        e._id === enquiry._id ? { ...e, likes: res.data.likes } : e
                                                    );
                                                    setEnquiries(updatedEnquiries);
                                                } catch (err) { console.error(err); }
                                            }}
                                            className="btn-primary"
                                            style={{ padding: '5px 10px', fontSize: '0.9rem', marginRight: '10px' }}
                                        >
                                            ❤️ {enquiry.likes ? enquiry.likes.length : 0}
                                        </button>
                                        <Link to={`/edit-enquiry/${enquiry._id}`} style={{ color: '#aaa' }}>
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="group-chat-container">
                    <GroupChat category={category} />
                </div>
            </div>
        </div>
    );
};

export default GroupDetails;
