import React, { useState } from 'react';
import { useSplitwise } from '../context/SplitwiseContext';

const FriendsTab = () => {
    const { users, currentUser, expenses, getExpensesBetweenUsers, getBalanceBetweenUsers } = useSplitwise();
    const [activeFriend, setActiveFriend] = useState(null);

    const getExpensesWithFriend = (friendId, index) => {
        if (!friendId) return [];
        return getExpensesBetweenUsers(currentUser.id, friendId);
    };

    const getBalanceWithFriend = (friendId, index) => {
        if (!friendId) return { balance: 0, status: 'settled' };
        const balance = getBalanceBetweenUsers(currentUser.id, friendId);

        // Calculate net balance
        const userBalance = balance[currentUser.id] || 0;
        const friendBalance = balance[friendId] || 0;
        const netBalance = userBalance - friendBalance;

        if (netBalance > 0) {
            return { balance: netBalance, status: 'i_owe' };
        } else if (netBalance < 0) {
            return { balance: Math.abs(netBalance), status: 'owes_me' };
        } else {
            return { balance: 0, status: 'settled' };
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatAmount = (amount) => {
        return `$${parseFloat(amount).toFixed(2)}`;
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'owes_me': return '#28a745'; // Green
            case 'i_owe': return '#dc3545';   // Red
            case 'settled': return '#6c757d'; // Gray
            default: return '#6c757d';
        }
    };

    const getStatusText = (status) => {
        switch (status) {
            case 'owes_me': return 'owes you';
            case 'i_owe': return 'you owe';
            case 'settled': return 'settled up';
            default: return 'settled up';
        }
    };

    const friends = Object.values(users).filter(user => user.id !== currentUser.id);
    const friendExpenses = getExpensesWithFriend(activeFriend);
    const balanceInfo = getBalanceWithFriend(activeFriend);

    return (
        <div className="friends-tab">
            <div className="friends-header">
                <h2>👥 Friends</h2>
                <p>Click on a friend to view your shared expenses</p>
            </div>

            <div className="friends-content">
                <div className="friends-list">
                    <h3>Your Friends ({friends.length})</h3>
                    {friends.length === 0 ? (
                        <div className="no-friends">
                            <p>No friends added yet. Add some friends to start splitting expenses!</p>
                        </div>
                    ) : (
                        <div className="friends-grid">
                            {friends.map((friend, index) => {
                                const friendBalance = getBalanceWithFriend(friend.id, index);
                                return (
                                    <div
                                        key={friend.id}
                                        className={`friend-card ${activeFriend === friend.id ? 'active' : ''}`}
                                        onClick={() => setActiveFriend(friend.id)}
                                    >
                                        <div className="friend-avatar">
                                            {friend.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="friend-info">
                                            <h4>{friend.name}</h4>
                                            <p className="friend-email">{friend.email}</p>
                                            <div
                                                className="balance-indicator"
                                                style={{ color: getStatusColor(friendBalance.status) }}
                                            >
                                                {friendBalance.balance > 0 ? (
                                                    <span>
                                                        {friendBalance.status === 'owes_me' ? 'Owes you' : 'You owe'} {formatAmount(friendBalance.balance)}
                                                    </span>
                                                ) : (
                                                    <span>Settled up</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {activeFriend && (
                    <div className="expenses-section">
                        <div className="expenses-header">
                            <h3>Expenses with {users[activeFriend]?.name}</h3>
                            <div className="balance-summary">
                                <span
                                    className="balance-amount"
                                    style={{ color: getStatusColor(balanceInfo.status) }}
                                >
                                    {balanceInfo.balance > 0 ? (
                                        <>
                                            {balanceInfo.status === 'owes_me' ? 'They owe you' : 'You owe them'} {formatAmount(balanceInfo.balance)}
                                        </>
                                    ) : (
                                        'All settled up!'
                                    )}
                                </span>
                            </div>
                        </div>

                        <div className="expenses-list">
                            {friendExpenses.length === 0 ? (
                                <div className="no-expenses">
                                    <p>No expenses shared with {users[activeFriend]?.name} yet.</p>
                                </div>
                            ) : (
                                friendExpenses.map((expense) => {
                                    const userParticipant = expense.participants.find(p => p.userId === currentUser.id);
                                    const friendParticipant = expense.participants.find(p => p.userId === activeFriend);
                                    const paidByUser = expense.paidBy === currentUser.id;

                                    return (
                                        <div key={expense.id} className="expense-item">
                                            <div className="expense-main">
                                                <div className="expense-description">
                                                    <h4>{expense.description}</h4>
                                                    <p className="expense-date">{formatDate(expense.date)}</p>
                                                </div>
                                                <div className="expense-amount">
                                                    <span className="total-amount">{formatAmount(expense.amount)}</span>
                                                    <span className="split-type">{expense.splitType}</span>
                                                </div>
                                            </div>

                                            <div className="expense-details">
                                                <div className="expense-breakdown">
                                                    <div className="participant-detail">
                                                        <span className="participant-name">
                                                            {paidByUser ? 'You' : users[expense.paidBy]?.name} paid
                                                        </span>
                                                        <span className="participant-amount paid">
                                                            {formatAmount(expense.amount)}
                                                        </span>
                                                    </div>

                                                    {userParticipant && (
                                                        <div className="participant-detail">
                                                            <span className="participant-name">Your share</span>
                                                            <span className={`participant-amount ${userParticipant.status}`}>
                                                                {userParticipant.status === 'paid' ? 'Paid' : formatAmount(userParticipant.amount)}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {friendParticipant && (
                                                        <div className="participant-detail">
                                                            <span className="participant-name">{users[activeFriend]?.name}'s share</span>
                                                            <span className={`participant-amount ${friendParticipant.status}`}>
                                                                {friendParticipant.status === 'paid' ? 'Paid' : formatAmount(friendParticipant.amount)}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FriendsTab;