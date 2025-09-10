import React, { useState } from 'react';
import { useSplitwise } from '../context/SplitwiseContext';
import AddUserSplitwise from './AddUserSplitwise';
import ExpenseAdditonSplitwise from './ExpenseAdditonSplitwise';
import FriendsTab from './FriendsTab';
import './Splitwise.scss';

const Splitwise = () => {
    const {
        users,
        currentUser,
        createCurrentUser,
    } = useSplitwise();
    const [showForm, setShowForm] = useState({
        friendsTab: true
    });
    const [userData, setUserData] = useState({
        name: '',
        email: '',
    });
    return (
        <div className="splitwise">
            <div className="container">
                <h1>💰 Splitwise</h1>
                {currentUser === null && (
                    <div className="current-user-form">
                        <h2>Create Your Profile</h2>
                        <p style={{ color: '#6c757d', marginBottom: '1rem', textAlign: 'center' }}>
                            Get started by creating your profile to manage expenses
                        </p>
                        <input
                            type="text"
                            placeholder="Enter your name"
                            value={userData.name}
                            onChange={e =>
                                setUserData({
                                    ...userData,
                                    name: e.target.value,
                                    email: !userData.email ? e.target.value + '@gmail.com' : '',
                                })
                            }
                        />
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={userData.email}
                            onChange={e => setUserData({ ...userData, email: e.target.value })}
                        />
                        <button
                            disabled={!userData.name || !userData.email}
                            onClick={() => {
                                createCurrentUser({ name: userData.name, email: userData.email });
                                setUserData({ name: '', email: '' });
                            }}
                        >
                            Create Profile
                        </button>
                    </div>
                )}
                {currentUser !== null && (
                    <div>
                        <div className="welcome-section">
                            <h2>👋 Welcome back, {currentUser.name}!</h2>
                            <p style={{ color: '#6c757d', marginTop: '0.5rem' }}>
                                Manage your expenses and split bills with friends
                            </p>
                        </div>
                        <div className="splitwise-nav">
                            <button
                                className={showForm.friendsTab ? 'active' : ''}
                                onClick={() =>
                                    setShowForm({
                                        friendsTab: true,
                                    })
                                }
                            >
                                👥 Friends
                            </button>
                            <button
                                className={showForm.addUser ? 'active' : ''}
                                onClick={() =>
                                    setShowForm({
                                        addUser: true,
                                    })
                                }
                            >
                                👤 Add User
                            </button>
                            <button
                                className={showForm.addGroup ? 'active' : ''}
                                onClick={() =>
                                    setShowForm({
                                        addGroup: true,
                                    })
                                }
                            >
                                👥 Add Group
                            </button>
                            <button
                                className={showForm.addExpense ? 'active' : ''}
                                onClick={() =>
                                    setShowForm({
                                        addExpense: true,
                                    })
                                }
                            >
                                💸 Add Expense
                            </button>
                        </div>
                        {showForm.friendsTab && <FriendsTab />}

                        {showForm.addUser && <AddUserSplitwise />}
                        {showForm.addGroup && (
                            <div className="form-data">
                                <h2>Add Group</h2>
                                <div className="form-container">
                                    <p style={{ color: '#6c757d', textAlign: 'center' }}>
                                        Group functionality coming soon! 🚀
                                    </p>
                                </div>
                            </div>
                        )}
                        {showForm.addExpense && Object.values(users).length > 1 && (
                            <ExpenseAdditonSplitwise />
                        )}
                        {showForm.addExpense && Object.values(users).length <= 1 && (
                            <div className="form-data">
                                <h2>Add Expense</h2>
                                <div className="form-container">
                                    <p style={{ color: '#6c757d', textAlign: 'center' }}>
                                        Add more users first to create expenses! 👥
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Splitwise;
