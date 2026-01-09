import React from 'react';
import { Link } from 'react-router-dom';

const categories = ['General', 'Technical', 'Business', 'Support', 'Other'];

const Groups = () => {
    return (
        <div className="container" style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '2rem', textAlign: 'center', color: '#00f0ff' }}>
                Enquiry Groups
            </h2>
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '2rem',
                }}
            >
                {categories.map((category) => (
                    <Link key={category} to={`/groups/${category}`} className="card group-card">
                        <h3 style={{ color: '#00f0ff', marginBottom: '1rem' }}>{category}</h3>
                        <p style={{ color: '#a0a0b0' }}>
                            Join the {category} discussion and connect with experts.
                        </p>
                        <div
                            style={{
                                marginTop: '1rem',
                                display: 'flex',
                                justifyContent: 'flex-end',
                            }}
                        >
                            <span className="btn-text">Enter Group &rarr;</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Groups;
