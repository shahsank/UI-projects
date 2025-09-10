import React, { useState } from 'react';
import { useSplitwise } from '../context/SplitwiseContext';

const ExpenseAdditonSplitwise = () => {
    const { users, currentUser, splitTypes, addExpense } = useSplitwise();
    const [expenseData, setExpenseData] = useState({
        description: '',
        amount: '',
        paidBy: '',
        splitType: '',
        participants: []
    });

    const handlePaidByChange = (userId) => {
        setExpenseData(prev => ({
            ...prev,
            paidBy: userId,
            participants: [userId] // Start with the person who paid
        }));
    };

    const handleParticipantChange = (userId) => {
        setExpenseData(prev => ({
            ...prev,
            participants: prev.participants.includes(userId)
                ? prev.participants.filter(id => id !== userId)
                : [...prev.participants, userId]
        }));
    };

    const isFormValid = () => {
        return expenseData.description &&
            expenseData.amount &&
            expenseData.paidBy &&
            expenseData.splitType &&
            expenseData.participants.length >= 2;
    };

    return (
        <div className="form-data">
            <h2>💸 Add New Expense</h2>
            <div className="form-container">
                <div className="form-group">
                    <label>Description</label>
                    <input
                        type="text"
                        placeholder="What was this expense for?"
                        value={expenseData.description}
                        onChange={e =>
                            setExpenseData({ ...expenseData, description: e.target.value })
                        }
                    />
                </div>

                <div className="form-group">
                    <label>Amount</label>
                    <input
                        type="number"
                        placeholder="Enter amount"
                        value={expenseData.amount}
                        onChange={e =>
                            setExpenseData({ ...expenseData, amount: e.target.value })
                        }
                        min="0"
                    // step="0.01"
                    />
                </div>

                <div className="form-group">
                    <label>Who paid?</label>
                    <select
                        value={expenseData.paidBy}
                        onChange={e => handlePaidByChange(e.target.value)}
                    >
                        <option value="">Choose who paid...</option>
                        {Object.values(users).map(user => (
                            <option key={user.id} value={user.id}>
                                {user.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Split Type</label>
                    <select
                        value={expenseData.splitType}
                        onChange={e =>
                            setExpenseData({
                                ...expenseData,
                                splitType: e.target.value,
                            })
                        }
                    >
                        <option value="">Choose split type...</option>
                        {splitTypes.map(type => (
                            <option key={type} value={type}>
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Participants (select all involved)</label>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {Object.values(users).map(user => (
                            <label key={user.id} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <input
                                    type="checkbox"
                                    checked={expenseData.participants.includes(user.id)}
                                    onChange={() => handleParticipantChange(user.id)}
                                />
                                <span>{user.name}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <button
                    disabled={!isFormValid()}
                    onClick={() => {
                        addExpense(expenseData);
                        setExpenseData({
                            description: '',
                            amount: '',
                            paidBy: '',
                            splitType: '',
                            participants: []
                        });
                    }}
                >
                    Add Expense
                </button>
            </div>
        </div>
    )
};

export default ExpenseAdditonSplitwise;