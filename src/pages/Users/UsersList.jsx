import { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';
import UserForm from './UserForm';
import styles from './UsersList.module.css';

import axios from 'axios';

// Mock Data removed

const UsersList = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/users');
            setUsers(res.data.map(u => ({
                id: u._id,
                name: u.username,
                email: u.email,
                role: u.role,
                specialty: u.specialty,
                grade: u.grade,
                profilePicture: u.profilePicture // Add this line
            })));
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
            try {
                await axios.delete(`/users/${id}`);
                setUsers(users.filter(u => u.id !== id));
            } catch (error) {
                console.error('Error deleting user', error);
                alert('Erreur lors de la suppression');
            }
        }
    };

    const handleEdit = (user) => {
        setSelectedUser(user);
        setShowModal(true);
    };

    const handleClose = () => {
        setShowModal(false);
        setSelectedUser(null);
    };

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.specialty.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className={styles.container}>
            <h1 className={styles.pageTitle}>Gestion des Utilisateurs</h1>
            <div className={styles.toolbar}>
                <div className={styles.search}>
                    <Search size={20} className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Rechercher un utilisateur..."
                        className={styles.searchInput}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <button className={styles.addButton} onClick={() => { setSelectedUser(null); setShowModal(true); }}>
                    <Plus size={20} />
                    <span>Nouvel Utilisateur</span>
                </button>
            </div>

            <div className={styles.tableCard}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th>Nom Complet</th>
                            <th>Email</th>
                            <th>Rôle</th>
                            <th>Spécialité</th>
                            <th>Grade</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map((user) => (
                            <tr key={user.id}>
                                <td className={styles.nameCell}>
                                    <div className={styles.avatar}>
                                        {user.profilePicture ? (
                                            <img
                                                src={`http://localhost:5000${user.profilePicture}`}
                                                alt={user.name}
                                                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            user.name.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <span>{user.name}</span>
                                </td>
                                <td>{user.email}</td>
                                <td>
                                    <span className={`${styles.badge} ${styles[user.role]}`}>
                                        {user.role === 'coordinator' ? 'Coordinateur' : 'Auditeur'}
                                    </span>
                                </td>
                                <td>{user.specialty}</td>
                                <td>
                                    <span className={styles.gradeBadge}>{user.grade}</span>
                                </td>
                                <td>
                                    <div className={styles.actions}>
                                        <button className={styles.actionBtn} onClick={() => handleEdit(user)}>
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            className={`${styles.actionBtn} ${styles.delete}`}
                                            onClick={() => handleDelete(user.id)}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {showModal && <UserForm onClose={handleClose} onSuccess={fetchUsers} user={selectedUser} />}
        </div>
    );
};

export default UsersList;
