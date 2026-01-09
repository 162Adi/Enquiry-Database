import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './Enquiries.css';

const Enquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(null);
  const { user, token } = useAuth();

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const fetchEnquiries = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/enquiries`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEnquiries(response.data.enquiries);
      setError('');
    } catch (err) {
      setError('Failed to fetch enquiries');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this enquiry?')) {
      return;
    }

    try {
      setDeleteLoading(id);
      await axios.delete(`${API_URL}/enquiries/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEnquiries(enquiries.filter((enq) => enq._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete enquiry');
    } finally {
      setDeleteLoading(null);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      General: '#6366f1',
      Technical: '#10b981',
      Business: '#f59e0b',
      Support: '#ef4444',
      Other: '#8b5cf6',
    };
    return colors[category] || colors.Other;
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="container">
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className="page-container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container">
        <div className="enquiries-header">
          <motion.h1
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
          >
            All Enquiries
          </motion.h1>
          <Link to="/create-enquiry" className="create-btn">
            <motion.span
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              + Create New
            </motion.span>
          </Link>
        </div>

        {error && (
          <motion.div
            className="error-message"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.div>
        )}

        {enquiries.length === 0 ? (
          <motion.div
            className="empty-state"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="empty-icon">📋</div>
            <h3>No enquiries yet</h3>
            <p>Be the first to create an enquiry!</p>
            <Link to="/create-enquiry" className="btn btn-primary">
              Create Enquiry
            </Link>
          </motion.div>
        ) : (
          <div className="enquiries-grid">
            <AnimatePresence>
              {enquiries.map((enquiry, index) => (
                <motion.div
                  key={enquiry._id}
                  className="enquiry-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                >
                  <div className="enquiry-header">
                    <span
                      className="category-badge"
                      style={{ backgroundColor: getCategoryColor(enquiry.category) }}
                    >
                      {enquiry.category}
                    </span>
                    {enquiry.createdBy?._id === user?.id && (
                      <div className="enquiry-actions">
                        <Link
                          to={`/edit-enquiry/${enquiry._id}`}
                          className="action-btn edit-btn"
                        >
                          ✏️
                        </Link>
                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDelete(enquiry._id)}
                          disabled={deleteLoading === enquiry._id}
                        >
                          {deleteLoading === enquiry._id ? '⏳' : '🗑️'}
                        </button>
                      </div>
                    )}
                  </div>
                  <h3 className="enquiry-title">{enquiry.title}</h3>
                  <p className="enquiry-description">{enquiry.description}</p>
                  <div className="enquiry-footer">
                    <span className="enquiry-author">
                      By {enquiry.createdBy?.username || 'Unknown'}
                    </span>
                    <span className="enquiry-date">
                      {new Date(enquiry.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default Enquiries;

