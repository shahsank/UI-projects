import React, { useState } from 'react';
import { useSplitwise } from '../context/SplitwiseContext';

const AddUserSplitwise = () => {
    const { addUser } = useSplitwise();
    const [newUserData, setNewUserData] = useState({
        name: '',
        email: '',
    });

    return (
        <div className="form-data">
            <h2>👤 Add New User</h2>
            <div className="form-container">
                <div className="form-group">
                    <label>Name</label>
                    <input
                        type="text"
                        placeholder="Enter user's name"
                        value={newUserData.name}
                        onChange={e =>
                            setNewUserData({
                                ...newUserData,
                                name: e.target.value,
                                email: !newUserData.email ? e.target.value + '@gmail.com' : '',
                            })
                        }
                    />
                </div>
                <div className="form-group">
                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter user's email"
                        value={newUserData.email}
                        onChange={e => setNewUserData({ ...newUserData, email: e.target.value })}
                    />
                </div>
                <button
                    disabled={!newUserData.name || !newUserData.email}
                    onClick={() => {
                        addUser(newUserData);
                        setNewUserData({ name: '', email: '' });
                    }}
                >
                    Add User
                </button>
            </div>
        </div>
    )
}

export default AddUserSplitwise;