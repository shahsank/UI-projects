import React, { useEffect, createContext, useContext, useState, useCallback } from 'react';

const SplitwiseContext = createContext();

const splitwiseStorgeKeys = {
    USERS: 'splitwise_users',
    GROUPS: 'splitwise_groups',
    EXPENSES: 'splitwise_expenses',
    CURRENT_USER: 'splitwise_currentUser',
    SPLIT_TYPES: 'splitwise_splitTypes',
}

export const useSplitwise = () => {
    const context = useContext(SplitwiseContext);
    if (!context) {
        throw new Error('useSplitwise must be used within a SplitwiseProvider');
    }
    return context;
};

export const SplitwiseProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(() => {
        const stored = JSON.parse(localStorage.getItem(splitwiseStorgeKeys.CURRENT_USER));
        return stored || null;
    });

    const [users, setUsers] = useState(() => {
        const stored = JSON.parse(localStorage.getItem(splitwiseStorgeKeys.USERS));
        return stored || {};
    });
    const [groups, setGroups] = useState([]);
    const [expenses, setExpenses] = useState(() => {
        const stored = JSON.parse(localStorage.getItem(splitwiseStorgeKeys.EXPENSES));
        return stored || {};
    });
    const [splitTypes] = useState([
        'equally',
        'you owe me',
        'I owe you',
        'percentage',
    ]);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem(splitwiseStorgeKeys.CURRENT_USER, JSON.stringify(currentUser));
        }
    }, [currentUser])

    useEffect(() => {
        localStorage.setItem(splitwiseStorgeKeys.USERS, JSON.stringify(users));
    }, [users])

    useEffect(() => {
        localStorage.setItem(splitwiseStorgeKeys.EXPENSES, JSON.stringify(expenses));
    }, [expenses])

    const createCurrentUser = useCallback(user => {
        addUser(user, true);
    }, []);

    const createUser = useCallback(user => {
        const userObject = {
            name: user.name,
            email: user.email,
            id: Date.now().toString(),
        };
        return userObject;
    }, []);

    const addUser = useCallback((user, isCurrent = false) => {
        const userObject = createUser(user);
        setUsers(prev => ({ ...prev, [userObject.id]: userObject }));
        if (isCurrent) setCurrentUser(userObject);
    }, []);

    const addExpense = useCallback(expense => {
        const expenseObject = createExpense(expense);
        setExpenses(prev => ({ ...prev, [expenseObject.id]: expenseObject }));
    }, []);

    const calculateSplits = (totalAmount, participants, splitType, paidBy) => {
        console.log(participants, totalAmount, participants, splitType, paidBy)
        const numParticipants = participants.length;

        switch (splitType) {
            case 'equally':
                const equalAmount = totalAmount / numParticipants;
                return participants.map((userId, index) => ({
                    userId,
                    amount: equalAmount,
                    status: userId === paidBy ? 'paid' : 'owes',
                    percentage: (1 / numParticipants) * 100
                }));

            case 'I owe you':
                // Current user owes the full amount to the other person
                return participants.map(userId => ({
                    userId,
                    amount: userId === currentUser.id ? totalAmount : 0,
                    status: userId === currentUser.id ? 'owes' : 'owed',
                    percentage: userId === currentUser.id ? 100 : 0
                }));

            case 'you owe me':
                // Other person owes the full amount to current user
                return participants.map(userId => ({
                    userId,
                    amount: userId === currentUser.id ? 0 : totalAmount,
                    status: userId === currentUser.id ? 'owed' : 'owes',
                    percentage: userId === currentUser.id ? 0 : 100
                }));

            case 'percentage':
                // This would need percentage data from the form
                return participants.map(p => ({
                    userId: p.userId,
                    amount: (totalAmount * p.percentage) / 100,
                    status: p.userId === paidBy ? 'paid' : 'owes',
                    percentage: p.percentage
                }));
        }
    };

    const createExpense = useCallback(expenseData => {
        const { description, amount, paidBy, splitType, participants } = expenseData;
        const calculatedParticipants = calculateSplits(amount, participants, splitType, paidBy);
        return {
            id: Date.now().toString(),
            description,
            amount: parseFloat(amount),
            paidBy,
            date: new Date().toISOString(),
            splitType,
            expenses: calculatedParticipants,
            participants,
            category: expenseData.category || 'general'
        };
    }, []);

    const getExpensesBetweenUsers = (userId1, userId2) => {
        return Object.values(expenses).filter(expense => {
            return expense.participants.some(p => {
                return p === userId1
            }) &&
                expense.participants.some(p => {
                    return p === userId2
                })
        });
    };

    const getBalanceBetweenUsers = (userId1, userId2) => {
        if (userId1 === userId2) return {};
        const relevantExpenses = getExpensesBetweenUsers(userId1, userId2);
        // Calculate who owes whom what
        const acc = {
            [userId1]: 0,
            [userId2]: 0,
        }
        return relevantExpenses.reduce((acc, expense, index) => {
            const { expenses } = expense;
            console.log(expenses, 'expenses')
            expenses.forEach((p, index) => {
                acc[userId1] = p.userId === userId1 && p.status === 'owes' ? acc[userId1] + Number(p.amount) : acc[userId1];
                acc[userId2] = p.userId === userId2 && p.status === 'owes' ? acc[userId2] + Number(p.amount) : acc[userId2];
            })
            console.log(acc, index, 'acc')
            return acc;
        }, acc)
    };

    const value = {
        users,
        currentUser,
        groups,
        expenses,
        createCurrentUser,
        splitTypes,
        addExpense,
        addUser,
        getBalanceBetweenUsers,
        getExpensesBetweenUsers,
    };

    return (
        <SplitwiseContext.Provider value={value}>
            {children}
        </SplitwiseContext.Provider>
    );
};
