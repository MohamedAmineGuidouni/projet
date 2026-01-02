import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Check, Brain, Zap, Users } from 'lucide-react';
import styles from './TaskAssignment.module.css';
import axios from 'axios';

const TaskAssignment = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mode, setMode] = useState('manual'); // 'manual', 'semi-auto', 'ai'
    const [selectedUser, setSelectedUser] = useState(null);
    const [justification, setJustification] = useState('');

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const res = await axios.get(`/tasks/${id}`);
                setTask(res.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchTask();
    }, [id]);

    const fetchCandidates = async (currentMode) => {
        setLoading(true);
        try {
            const res = await axios.get(`/assignment/candidates/${id}?mode=${currentMode}`);
            setCandidates(res.data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching candidates', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchCandidates(mode);
        }
    }, [id, mode]);

    const handleAssign = async () => {
        if (!selectedUser) return alert('Veuillez sélectionner un auditeur');
        if (!justification && mode !== 'manual') return alert('Une justification est requise pour ce mode');

        try {
            await axios.post(`/assignment/assign/${id}`, {
                userId: selectedUser._id,
                method: mode,
                justification
            });
            alert('Affectation réussie !');
            navigate(`/tasks/${id}`);
        } catch (error) {
            alert(error.response?.data?.message || 'Erreur lors de l’affectation');
        }
    };

    if (!task) return <div className="p-8">Chargement...</div>;

    return (
        <div className={styles.container}>
            <button onClick={() => navigate(`/tasks/${id}`)} className={styles.backBtn}>
                <ArrowLeft size={18} />
                Retour aux détails
            </button>

            <header className={styles.header}>
                <h1 className={styles.title}>Affectation : {task.name}</h1>
                <p className={styles.subtitle}>{task.type} • {new Date(task.startDate).toLocaleDateString()}</p>
            </header>

            <div className={styles.tabs}>
                <button
                    className={`${styles.tab} ${mode === 'manual' ? styles.activeTab : ''}`}
                    onClick={() => { setMode('manual'); setSelectedUser(null); }}
                >
                    <Users size={18} style={{ marginRight: 8 }} />
                    Manuel
                </button>
                <button
                    className={`${styles.tab} ${mode === 'semi-auto' ? styles.activeTab : ''}`}
                    onClick={() => { setMode('semi-auto'); setSelectedUser(null); }}
                >
                    <Zap size={18} style={{ marginRight: 8 }} />
                    Semi-Automatisé
                </button>
                <button
                    className={`${styles.tab} ${mode === 'ai' ? styles.activeTab : ''}`}
                    onClick={() => { setMode('ai'); setSelectedUser(null); }}
                >
                    <Brain size={18} style={{ marginRight: 8 }} />
                    IA Optimisée
                </button>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">Chargement des suggestions...</div>
            ) : (
                <div className={styles.grid}>
                    {candidates.length === 0 && <p>Aucun candidat trouvé pour ces critères.</p>}
                    {candidates.map((item) => {
                        // Handle structure diff: Manual returns { user... } inside format or raw?
                        // Controller returns: { user, score, reasons } for all modes now
                        const user = item.user;
                        const isSelected = selectedUser?._id === user._id;

                        return (
                            <div
                                key={user._id}
                                className={`${styles.card} ${isSelected ? styles.selected : ''}`}
                                onClick={() => setSelectedUser(user)}
                            >
                                <div className={styles.cardHeader}>
                                    <div className={styles.userInfo}>
                                        <div className={styles.avatar}>
                                            {user.username.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="font-bold">{user.username}</div>
                                            <div className="text-xs text-muted">{user.specialty} • Grade {user.grade}</div>
                                        </div>
                                    </div>
                                    {mode !== 'manual' && <div className={styles.score}>{Math.round(item.score)}%</div>}
                                </div>

                                {item.reasons && item.reasons.length > 0 && (
                                    <div className={styles.reasons}>
                                        <h4 className={styles.reasonTitle}>Analyse :</h4>
                                        <ul className={styles.reasonList}>
                                            {item.reasons.map((r, idx) => (
                                                <li key={idx} className={styles.reasonItem}>
                                                    <Check size={14} className={styles.check} />
                                                    {r}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {selectedUser && (
                <div className={styles.actions}>
                    <h3>Validation de l'affectation</h3>
                    <p className="mb-4">
                        Vous allez affecter <strong>{selectedUser.username}</strong> via le mode
                        <strong> {mode === 'manual' ? 'Manuel' : mode === 'semi-auto' ? 'Semi-Automatisé' : 'IA'}</strong>.
                    </p>

                    <label className="block text-sm font-medium mb-2">Justification (Obligatoire pour Semi-Auto/IA)</label>
                    <textarea
                        className={styles.textarea}
                        placeholder="Expliquez pourquoi ce choix a été validé..."
                        value={justification}
                        onChange={(e) => setJustification(e.target.value)}
                    />

                    <button className={styles.confirmBtn} onClick={handleAssign}>
                        Confirmer l'affectation
                    </button>
                </div>
            )}
        </div>
    );
};

export default TaskAssignment;
