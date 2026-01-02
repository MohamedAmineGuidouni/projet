import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Upload } from 'lucide-react';
import axios from 'axios';
import styles from './TaskForm.module.css';

const TaskForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = !!id;

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: '',
        startDate: '',
        endDate: '',
        isRemunerated: false,
        vehicleNeeded: false,
        places: 1,
        direction: '',
        file: null,
        scope: 'particuliere',
        specialties: [], // Multi-select mock
        grades: []
    });

    useEffect(() => {
        if (isEditMode) {
            const fetchTask = async () => {
                try {
                    const res = await axios.get(`http://localhost:5000/api/tasks/${id}`, {
                        headers: { Authorization: `Bearer ${localStorage.getItem('taskme_token')}` }
                    });
                    const data = res.data;
                    setFormData({
                        title: data.name,
                        description: data.description,
                        type: data.type,
                        startDate: data.startDate.split('T')[0],
                        endDate: data.endDate.split('T')[0],
                        isRemunerated: data.isPaid,
                        vehicleNeeded: data.needsVehicle,
                        places: data.capacity,
                        direction: data.direction,
                        specialties: data.specialties,
                        grades: data.grades[0] || 'All', // Simple mapping
                        file: null
                    });
                } catch (error) {
                    console.error('Error fetching task for edit', error);
                }
            };
            fetchTask();
        }
    }, [id, isEditMode]);

    const handleChange = (e) => {
        const { name, value, type, checked, files } = e.target;
        console.log("file:" + type)
        if (type === 'file') {
            setFormData(prev => ({
                ...prev,
                [name]: files[0]
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: type === 'checkbox' ? checked : value
            }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const data = new FormData();
            data.append('name', formData.title);
            data.append('description', formData.description);
            data.append('type', formData.type);
            data.append('startDate', formData.startDate);
            data.append('endDate', formData.endDate);
            data.append('isPaid', formData.isRemunerated);
            data.append('needsVehicle', formData.vehicleNeeded);
            data.append('capacity', formData.places);
            data.append('direction', formData.direction || '');
            data.append('scope', formData.scope);

            // Handle arrays (mock for now, but backend expects them)
            if (formData.specialties) data.append('specialties', formData.specialties);
            if (formData.grades && formData.grades !== 'All') {
                data.append('grades', formData.grades);
            }

            if (formData.file) {
                data.append('pdfFile', formData.file);
            }

            const token = localStorage.getItem('taskme_token'); // Correct key

            if (isEditMode) {
                await axios.put(`http://localhost:5000/api/tasks/${id}`, data, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('Task Updated Successfully');
            } else {
                await axios.post('http://localhost:5000/api/tasks', data, {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                        'Authorization': `Bearer ${token}`
                    }
                });
                console.log('Task Created Successfully');
            }

            console.log('Task Created Successfully');
            navigate('/tasks');
        } catch (error) {
            console.error('Error creating task:', error.response?.data?.message || error.message);
            alert('Erreur lors de la création de la tâche: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <button onClick={() => navigate('/tasks')} className={styles.backBtn}>
                    <ArrowLeft size={20} />
                    <span>Retour</span>
                </button>
                <h1 className={styles.title}>{isEditMode ? 'Modifier la Tâche' : 'Créer une nouvelle Tâche'}</h1>
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
                {/* Section 1: Informations Générales */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Informations Générales</h2>
                    <div className={styles.grid2}>
                        <div className={styles.field}>
                            <label>Titre de la tâche</label>
                            <input
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                placeholder="Ex: Formation Pédagogique"
                                required
                            />
                        </div>
                        <div className={styles.field}>
                            <label>Type de mission</label>
                            <select name="type" value={formData.type} onChange={handleChange} required>
                                <option value="">Sélectionner...</option>
                                <option value="Formateur">Formateur</option>
                                <option value="Membre de jury">Membre de jury</option>
                                <option value="Bénéficiaire de formation">Bénéficiaire de formation</option>
                                <option value="Observateur">Observateur</option>
                                <option value="Concepteur d'évaluation">Concepteur d'évaluation</option>
                            </select>
                        </div>
                    </div>

                    {/* New Scope & Specialties Section */}
                    <div className={styles.grid2} style={{ marginTop: '1rem' }}>
                        <div className={styles.field}>
                            <label>Nature de la mission</label>
                            <div className={styles.radioGroup}>
                                <label>
                                    <input
                                        type="radio"
                                        name="scope"
                                        value="particuliere"
                                        checked={formData.scope === 'particuliere'}
                                        onChange={handleChange}
                                    /> Particulière (Une seule spécialité)
                                </label>
                                <label>
                                    <input
                                        type="radio"
                                        name="scope"
                                        value="commune"
                                        checked={formData.scope === 'commune'}
                                        onChange={handleChange}
                                    /> Commune (Plusieurs spécialités)
                                </label>
                            </div>
                        </div>
                        <div className={styles.field}>
                            <label>Spécialités concernées</label>
                            <select
                                name="specialties"
                                onChange={(e) => {
                                    const val = e.target.value;
                                    setFormData(prev => ({
                                        ...prev,
                                        specialties: prev.scope === 'particuliere' ? [val] : [...prev.specialties, val] // Simple logic
                                    }));
                                }}
                            // value={formData.specialties[0]} // Simplification for demo
                            >
                                <option value="">Sélectionner...</option>
                                <option value="pedagogique">Pédagogique</option>
                                <option value="orientation">Orientation</option>
                                <option value="planification">Planification</option>
                                <option value="financier">Financier</option>
                                <option value="administration">Administration</option>
                            </select>
                            <small>{formData.specialties.join(', ')}</small>
                            {formData.scope === 'commune' && (
                                <button type="button" onClick={() => setFormData(p => ({ ...p, specialties: [] }))} style={{ fontSize: '0.7rem', color: 'red', marginLeft: '10px' }}>Réinitialiser</button>
                            )}
                        </div>
                    </div>

                    <div className={styles.field}>
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            required
                        />
                    </div>
                </section>

                {/* Section 2: Planification & Logistique */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Planification & Logistique</h2>
                    <div className={styles.grid2}>
                        <div className={styles.field}>
                            <label>Date de début</label>
                            <input type="date" name="startDate" value={formData.startDate} onChange={handleChange} required />
                        </div>
                        <div className={styles.field}>
                            <label>Date de fin</label>
                            <input type="date" name="endDate" value={formData.endDate} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className={styles.checkboxGroup}>
                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="isRemunerated"
                                checked={formData.isRemunerated}
                                onChange={handleChange}
                            />
                            <span className={styles.customCheck}></span>
                            Mission Rémunérée
                        </label>

                        <label className={styles.checkboxLabel}>
                            <input
                                type="checkbox"
                                name="vehicleNeeded"
                                checked={formData.vehicleNeeded}
                                onChange={handleChange}
                            />
                            <span className={styles.customCheck}></span>
                            Nécessite un Véhicule
                        </label>
                    </div>

                    {formData.vehicleNeeded && (
                        <div className={styles.field}>
                            <label>Direction / Ligne</label>
                            <select name="direction" value={formData.direction} onChange={handleChange} required>
                                <option value="">Sélectionner une ligne...</option>
                                <option value="Rabat-Casa">Rabat - Casa</option>
                                <option value="Meknès-Errachidia">Meknès - Errachidia</option>
                                <option value="Marrakech-Agadir">Marrakech - Agadir</option>
                            </select>
                        </div>
                    )}
                </section>

                {/* Section 3: Population Cible */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Ciblage</h2>
                    <div className={styles.grid2}>
                        <div className={styles.field}>
                            <label>Nombre de places</label>
                            <input
                                type="number"
                                name="places"
                                value={formData.places}
                                onChange={handleChange}
                                min="1"
                                required
                            />
                        </div>
                        <div className={styles.field}>
                            <label>Grades Concernés</label>
                            <select name="grades" onChange={handleChange}>
                                <option value="All">Tous les grades</option>
                                <option value="A">Grade A uniquement</option>
                                <option value="B">Grade B uniquement</option>
                            </select>
                        </div>
                    </div>
                </section>

                {/* Section 4: Documents */}
                <section className={styles.section}>
                    <h2 className={styles.sectionTitle}>Documents Joints</h2>
                    <div className={styles.uploadBox}>
                        <Upload size={32} />
                        <p>Glisser le fichier administratif (PDF) ici ou cliquer pour parcourir</p>
                        <input
                            type="file"
                            name="file"
                            accept=".pdf"
                            onChange={handleChange}
                            className={styles.fileInput}
                        />
                    </div>
                </section>

                <div className={styles.actions}>
                    <button type="button" onClick={() => navigate('/tasks')} className={styles.cancelBtn}>Annuler</button>
                    <button type="submit" className={styles.submitBtn}>
                        <Save size={20} />
                        {isEditMode ? 'Modifier la Tâche' : 'Créer la Tâche'}
                    </button>
                </div>
            </form>
        </div >
    );
};

export default TaskForm;
