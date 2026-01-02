import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import styles from './Login.module.css'; // Reusing Login styles for consistency

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
        specialty: 'pedagogique', // Default
        grade: 'A', // Default
    });
    const [error, setError] = useState('');
    const { register } = useAuth();
    const navigate = useNavigate();

    const { username, email, password, confirmPassword, specialty, grade } = formData;

    const onChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Les mots de passe ne correspondent pas');
            return;
        }

        const userData = {
            username,
            email,
            password,
            specialty,
            grade,
            phone: formData.phone // Add phone
        };

        const res = await register(userData);
        if (res.success) {
            navigate('/');
        } else {
            setError(res.message);
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <Logo size="large" />
                    </div>
                    <h1 className={styles.title}>Créer un compte</h1>
                    <p className={styles.subtitle}>Rejoignez TaskMe</p>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && <div className={styles.error}>{error}</div>}

                    <div className={styles.inputGroup}>
                        <label htmlFor="username" className={styles.label}>Nom d'utilisateur</label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            value={username}
                            onChange={onChange}
                            className={styles.input}
                            placeholder="Votre nom d'utilisateur"
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="email" className={styles.label}>Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={email}
                            onChange={onChange}
                            className={styles.input}
                            placeholder="votre@email.com"
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="phone" className={styles.label}>Téléphone</label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={formData.phone || ''}
                            onChange={onChange}
                            className={styles.input}
                            placeholder="0612345678"
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="specialty" className={styles.label}>Spécialité</label>
                        <select
                            id="specialty"
                            name="specialty"
                            value={specialty}
                            onChange={onChange}
                            className={styles.input}
                        >
                            <option value="pedagogique">Pédagogique</option>
                            <option value="orientation">Orientation</option>
                            <option value="planification">Planification</option>
                            <option value="financier">Financier</option>
                        </select>
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="grade" className={styles.label}>Grade</label>
                        <select
                            id="grade"
                            name="grade"
                            value={grade}
                            onChange={onChange}
                            className={styles.input}
                        >
                            <option value="A">Grade A</option>
                            <option value="B">Grade B</option>
                            <option value="C">Grade C</option>
                        </select>
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="password" className={styles.label}>Mot de passe</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={password}
                            onChange={onChange}
                            className={styles.input}
                            placeholder="**********"
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="confirmPassword" className={styles.label}>Confirmer mot de passe</label>
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={onChange}
                            className={styles.input}
                            placeholder="**********"
                            required
                        />
                    </div>

                    <button type="submit" className={styles.button}>
                        S'inscrire
                    </button>

                    <div className={styles.footer} style={{ marginTop: '1rem', borderTop: 'none' }}>
                        <p>Déjà un compte? <Link to="/login" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 'bold' }}>Se connecter</Link></p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Register;
