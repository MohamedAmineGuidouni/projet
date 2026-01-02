import { useState } from 'react';
import { X, Truck, Check } from 'lucide-react';
import styles from './VehicleAssignmentModal.module.css';

const mockVehicles = [
    { id: 1, brand: 'Dacia', model: 'Logan', matricule: '12345-A-1', status: 'available' },
    { id: 2, brand: 'Renault', model: 'Clio', matricule: '67890-B-1', status: 'available' },
    { id: 3, brand: 'Peugeot', model: '208', matricule: '11223-D-1', status: 'maintenance' },
];

const VehicleAssignmentModal = ({ onClose, onAssign }) => {
    const [selectedId, setSelectedId] = useState(null);

    const handleAssign = () => {
        if (selectedId) {
            onAssign(mockVehicles.find(v => v.id === selectedId));
            onClose();
        }
    };

    return (
        <div className={styles.overlay}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h3>Affecter un Véhicule</h3>
                    <button onClick={onClose}><X size={20} /></button>
                </div>

                <div className={styles.list}>
                    {mockVehicles.map(v => (
                        <div
                            key={v.id}
                            className={`${styles.item} ${selectedId === v.id ? styles.selected : ''} ${v.status !== 'available' ? styles.disabled : ''}`}
                            onClick={() => v.status === 'available' && setSelectedId(v.id)}
                        >
                            <Truck size={20} className={styles.icon} />
                            <div className={styles.info}>
                                <span className={styles.name}>{v.brand} {v.model}</span>
                                <span className={styles.matricule}>{v.matricule}</span>
                            </div>
                            <div className={styles.status}>
                                {v.status === 'available' ? (
                                    selectedId === v.id ? <Check size={20} className={styles.check} /> : <span className={styles.badgeOk}>Dispo</span>
                                ) : (
                                    <span className={styles.badgeBusy}>Indispo</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <button className={styles.confirmBtn} onClick={handleAssign} disabled={!selectedId}>
                    Valider l'affectation
                </button>
            </div>
        </div>
    );
};

export default VehicleAssignmentModal;
