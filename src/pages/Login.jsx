import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Login.module.css';
import Logo from '../components/Logo';

const Login = () => {
    const [identifier, setIdentifier] = useState(''); // Changed from username
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const res = await login(identifier, password);
            if (res.success) {
                navigate('/');
            } else {
                setError(res.message);
            }
        } catch (err) {
            setError('Une erreur est survenue');
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.card}>
                <div className={styles.header}>
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <Logo size="large" />
                    </div>
                    <h1 className={styles.title}>Bienvenue sur TaskMe</h1>
                    <p className={styles.subtitle}>Connectez-vous à votre espace</p>
                </div>

                <form onSubmit={handleSubmit} className={styles.form}>
                    {error && <div className={styles.error}>{error}</div>}

                    <div className={styles.inputGroup}>
                        <label htmlFor="identifier" className={styles.label}>Email, Téléphone ou Nom d'utilisateur</label>
                        <input
                            id="identifier"
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                            className={styles.input}
                            placeholder="Email, Tél ou Nom d'utilisateur"
                            required
                        />
                    </div>

                    <div className={styles.inputGroup}>
                        <label htmlFor="password" className={styles.label}>Mot de passe</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={styles.input}
                            placeholder="**********"
                            required
                        />
                    </div>

                    <button type="submit" className={styles.button}>
                        Se Connecter
                    </button>

                    <div className={styles.footer} style={{ marginTop: '1rem', borderTop: 'none', textAlign: 'center' }}>
                        <p>Pas de compte? <Link to="/register" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 'bold' }}>S'inscrire</Link></p>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Login;
