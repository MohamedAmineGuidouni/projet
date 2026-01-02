import { useState, useEffect } from 'react';
import { Calendar, MapPin, CheckCircle, XCircle, ArrowRight, Clock } from 'lucide-react';
import styles from './MyTasks.module.css';

import { useAuth } from '../../context/AuthContext';
import axios from 'axios';

// Mock Tasks removed

const MyTasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchMyTasks = async () => {
            if (!user) return;
            try {
                const res = await axios.get('/tasks');
                // Filter tasks assigned to current user
                const myTasks = res.data.filter(t =>
                    t.assignments && t.assignments.some(a => a.user._id === user._id)
                ).map(t => {
                    const assignment = t.assignments.find(a => a.user._id === user._id);
                    return {
                        id: t._id,
                        title: t.name,
                        type: t.type,
                        startDate: new Date(t.startDate).toLocaleDateString('fr-CA'),
                        endDate: new Date(t.endDate).toLocaleDateString('fr-CA'),
                        status: assignment.status === 'pending' ? 'pending_response' : assignment.status,
                        direction: t.direction
                        // Add more fields if needed
                    };
                });
                setTasks(myTasks);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching my tasks', error);
                setLoading(false);
            }
        };

        fetchMyTasks();
    }, [user]);

    const handleAction = async (id, action) => {
        try {
            // Map action to status
            let status = 'accepted'; // Default
            if (action === 'refuse') status = 'refused';
            if (action === 'delegate') return alert('Délegation non disponible pour le moment'); // Todo

            await axios.put(`/tasks/${id}/respond`, { status });

            // Optimistic update
            setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));

        } catch (error) {
            console.error('Error responding to task', error);
            alert('Erreur: ' + (error.response?.data?.message || 'Impossible de répondre'));
        }
    };

    return (
        <div className={styles.container}>
            <h1 className={styles.pageTitle}>Mes Missions</h1>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>Chargement...</div>
            ) : tasks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '2rem' }}>Aucune mission assignée.</div>
            ) : (
                <div className={styles.grid}>
                    {tasks.map(task => (
                        <div key={task.id} className={styles.card}>
                            <div className={styles.cardHeader}>
                                <div className={styles.typeBadge}>{task.type}</div>
                                <span className={`${styles.statusBadge} ${styles[task.status]}`}>
                                    {task.status === 'pending_response' ? 'Réponse Requise' :
                                        task.status === 'accepted' ? 'Acceptée' : task.status}
                                </span>
                            </div>

                            <h3 className={styles.title}>{task.title}</h3>

                            <div className={styles.meta}>
                                <div className={styles.metaItem}>
                                    <Calendar size={16} />
                                    <span>{task.startDate} au {task.endDate}</span>
                                </div>
                                <div className={styles.metaItem}>
                                    <MapPin size={16} />
                                    <span>{task.direction}</span>
                                </div>
                            </div>

                            {task.status === 'pending_response' && (
                                <div className={styles.actions}>
                                    <button
                                        onClick={() => handleAction(task.id, 'accept')}
                                        className={styles.acceptBtn}
                                    >
                                        <CheckCircle size={18} />
                                        Accepter
                                    </button>
                                    <div className={styles.secondaryActions}>
                                        <button
                                            className={styles.refuseBtn}
                                            onClick={() => handleAction(task.id, 'refuse')}
                                        >
                                            <XCircle size={18} />
                                            Refuser
                                        </button>
                                        <button className={styles.delegateBtn}>
                                            <ArrowRight size={18} />
                                            Déléguer
                                        </button>
                                    </div>
                                    <p className={styles.deadline}>
                                        <Clock size={14} /> Réponse requise sous 24h
                                    </p>
                                </div>
                            )}

                            {(task.status === 'accepted' || task.status === 'refused') && (
                                <div className={styles.acceptedBanner}>
                                    {task.status === 'accepted' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                                    <span>{task.status === 'accepted' ? 'Mission confirmée. Bon courage !' : 'Mission refusée.'}</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyTasks;
