import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, MapPin, Users, FileText, CheckCircle, Clock, Truck, Trash2 } from 'lucide-react';
import styles from './TaskDetails.module.css';
import VehicleAssignmentModal from '../Vehicles/VehicleAssignmentModal';

import axios from 'axios';

// Mock Data removed, using API now

const TaskDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showVehicleModal, setShowVehicleModal] = useState(false);
    const [assignedVehicle, setAssignedVehicle] = useState(null);

    useEffect(() => {
        const fetchTask = async () => {
            try {
                const res = await axios.get(`/tasks/${id}`);
                const data = res.data;
                // Map backend to frontend
                const mappedTask = {
                    id: data._id,
                    title: data.name,
                    description: data.description,
                    type: data.type,
                    startDate: new Date(data.startDate).toLocaleDateString('fr-CA'), // Formattable date
                    endDate: new Date(data.endDate).toLocaleDateString('fr-CA'),
                    status: data.assignments.length >= data.capacity ? 'assigned' : 'pending',
                    remunerated: data.isPaid,
                    places: data.capacity,
                    direction: data.direction,
                    grade: data.grades ? data.grades[0] : 'All', // Simple mapping
                    vehicleNeeded: data.needsVehicle,
                    pdfFile: data.pdfFile,
                    // Store helper for edit mode
                    originalData: data
                };
                setTask(mappedTask);
                setLoading(false);
            } catch (error) {
                console.error('Error fetching task', error);
                setLoading(false);
            }
        };
        fetchTask();
    }, [id]);

    const handleDelete = async () => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
            try {
                await axios.delete(`/tasks/${id}`);
                navigate('/tasks');
            } catch (error) {
                console.error('Error deleting task', error);
                alert('Erreur lors de la suppression de la tâche');
            }
        }
    };

    if (loading) return <div>Chargement...</div>;
    if (!task) return <div>Tâche non trouvée</div>;

    return (
        <div className={styles.container}>
            {showVehicleModal && (
                <VehicleAssignmentModal
                    onClose={() => setShowVehicleModal(false)}
                    onAssign={setAssignedVehicle}
                />
            )}
            <button onClick={() => navigate('/tasks')} className={styles.backBtn}>
                <ArrowLeft size={20} />
                <span>Retour à la liste</span>
            </button>

            <div className={styles.header}>
                <div className={styles.titleWrapper}>
                    <h1 className={styles.title}>{task.title}</h1>
                    <span className={`${styles.badge} ${styles[task.status]}`}>{task.status}</span>
                </div>
                <div className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => navigate(`/tasks/edit/${id}`)}>Modifier</button>
                    <button className={styles.deleteBtn} onClick={handleDelete} style={{ background: '#fee2e2', color: '#dc2626', border: 'none', padding: '0.5rem 1rem', borderRadius: '0.5rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Trash2 size={18} /> Supprimer
                    </button>
                    <button className={styles.assignBtn} onClick={() => navigate(`/tasks/${task.id}/assign`)}>Gérer les Affectations</button>
                </div>
            </div>

            <div className={styles.grid}>
                <div className={styles.mainCard}>
                    <h2 className={styles.sectionTitle}>Détails de la Mission</h2>

                    <div className={styles.metaGrid}>
                        <div className={styles.metaItem}>
                            <FileText className={styles.icon} />
                            <div>
                                <span className={styles.label}>Type</span>
                                <p className={styles.value}>{task.type}</p>
                            </div>
                        </div>

                        <div className={styles.metaItem}>
                            <Calendar className={styles.icon} />
                            <div>
                                <span className={styles.label}>Période</span>
                                <p className={styles.value}>{task.startDate} au {task.endDate}</p>
                            </div>
                        </div>

                        <div className={styles.metaItem}>
                            <MapPin className={styles.icon} />
                            <div>
                                <span className={styles.label}>Lieu / Direction</span>
                                <p className={styles.value}>{task.direction}</p>
                            </div>
                        </div>

                        {task.vehicleNeeded && (
                            <div className={styles.metaItem}>
                                <Truck className={styles.icon} />
                                <div>
                                    <span className={styles.label}>Véhicule</span>
                                    {assignedVehicle ? (
                                        <div className={styles.vehicleInfo}>
                                            <p className={styles.value}>{assignedVehicle.brand} {assignedVehicle.model}</p>
                                            <span className={styles.badgeVehicle}>{assignedVehicle.matricule}</span>
                                        </div>
                                    ) : (
                                        <button className={styles.linkBtn} onClick={() => setShowVehicleModal(true)}>
                                            Affecter un véhicule
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className={styles.metaItem}>
                            <Users className={styles.icon} />
                            <div>
                                <span className={styles.label}>Places</span>
                                <p className={styles.value}>{task.places} Auditeurs</p>
                            </div>
                        </div>

                        {task.pdfFile && (
                            <div className={styles.metaItem} style={{ gridColumn: '1 / -1' }}>
                                <FileText className={styles.icon} style={{ color: 'var(--primary)' }} />
                                <div>
                                    <span className={styles.label}>Document Joint</span>
                                    <a
                                        href={task.pdfFile.startsWith('http') ? task.pdfFile : `http://localhost:5000/${task.pdfFile}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={styles.linkBtn}
                                        style={{ textDecoration: 'none', marginTop: '0.2rem', display: 'inline-block' }}
                                    >
                                        Télécharger le PDF
                                    </a>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className={styles.description}>
                        <h3>Description</h3>
                        <p>{task.description}</p>
                    </div>

                    <div className={styles.tags}>
                        {task.remunerated && <span className={styles.tag}>Rémunérée</span>}
                        {task.vehicleNeeded && <span className={styles.tag}>Véhicule Requis</span>}
                        <span className={styles.tag}>{task.grade}</span>
                    </div>
                </div>

                <div className={styles.sidebarCard}>
                    <h2 className={styles.sectionTitle}>État des Affectations</h2>
                    <div className={styles.emptyState}>
                        <Clock size={40} />
                        <p>Aucun auditeur affecté pour le moment.</p>
                        <button className={styles.linkBtn}>Lancer l'affectation automatique</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TaskDetails;
