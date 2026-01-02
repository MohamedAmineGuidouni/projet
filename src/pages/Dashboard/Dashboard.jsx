import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart as BarIcon, Activity, Users, CheckCircle } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import styles from './Dashboard.module.css';

const StatCard = ({ title, value, icon: Icon, trend, trendClass, color, delay }) => (
    <motion.div
        className={`${styles.statCard} ${styles[color]}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: delay }}
    >
        <div className={styles.cardHeader}>
            <span className={styles.title}>{title}</span>
            <div className={styles.iconWrapper}>
                <Icon size={24} />
            </div>
        </div>
        <div className={styles.value}>{value}</div>
        {trend && <div className={`${styles.trend} ${styles[trendClass]}`}>{trend}</div>}
    </motion.div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalTasks: 0,
        pendingTasks: 0,
        activeAuditors: 0,
        assignmentRate: 0
    });
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Fetch tasks and users to calculate stats
                // In a real production app, we should have a dedicated /stats endpoint
                const [tasksRes, usersRes] = await Promise.all([
                    axios.get('/tasks'),
                    axios.get('/users')
                ]);

                const tasks = tasksRes.data;
                const users = usersRes.data;

                const totalTasks = tasks.length;
                const pendingTasks = tasks.filter(t =>
                    t.assignments.some(a => a.status === 'pending')
                    // Or check if task start date is future
                ).length;

                const activeAuditors = users.filter(u => u.role === 'auditor' && u.isActive).length;

                // Calculate Chart Data (Last 6 Months)
                const months = [];
                for (let i = 5; i >= 0; i--) {
                    const d = new Date();
                    d.setMonth(d.getMonth() - i);
                    months.push({
                        name: d.toLocaleString('fr-FR', { month: 'short' }),
                        month: d.getMonth(),
                        year: d.getFullYear(),
                        tasks: 0,
                        active: 0
                    });
                }

                tasks.forEach(task => {
                    const date = new Date(task.createdAt);
                    const monthIndex = months.findIndex(m => m.month === date.getMonth() && m.year === date.getFullYear());
                    if (monthIndex !== -1) {
                        months[monthIndex].tasks++;
                        // Count assignments as "active" activity
                        months[monthIndex].active += task.assignments.length;
                    }
                });
                setStats({
                    totalTasks,
                    pendingTasks,
                    activeAuditors,
                    assignmentRate: totalTasks > 0 ? Math.round((tasks.filter(t => t.assignments.some(a => a.status === 'accepted')).length / totalTasks) * 100) : 0
                });

                setChartData(months);
                setLoading(false);

            } catch (error) {
                console.error("Error fetching dashboard data", error);
                // Show error to user to help debug
                // alert("Erreur chargement dashboard: " + (error.response?.data?.message || error.message));
                // Commented out alert to avoid spamming on simple nav, but useful for debugging
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <div style={{ padding: '2rem' }}>Chargement du tableau de bord...</div>;

    return (
        <div className={styles.dashboard}>
            <div className={styles.grid}>
                <StatCard
                    title="Total Tâches"
                    value={stats.totalTasks}
                    icon={CheckCircle}
                    trend={stats.totalTasks > 0 ? "Actif" : "-"}
                    trendClass={stats.totalTasks > 0 ? "positive" : "neutral"}
                    color="blue"
                    delay={0.1}
                />
                <StatCard
                    title="Tâches en Cours"
                    value={stats.pendingTasks}
                    icon={Activity}
                    trend={stats.pendingTasks > 0 ? "En progrès" : "-"}
                    trendClass="neutral"
                    color="orange"
                    delay={0.2}
                />
                <StatCard
                    title="Auditeurs Actifs"
                    value={stats.activeAuditors}
                    icon={Users}
                    trend={stats.activeAuditors > 0 ? "Disponible" : "-"}
                    trendClass="positive"
                    color="green"
                    delay={0.3}
                />
                <StatCard
                    title="Taux d'Affectation"
                    value={`${stats.assignmentRate}%`}
                    icon={BarIcon}
                    trend="Moyenne"
                    trendClass="neutral"
                    color="purple"
                    delay={0.4}
                />
            </div>

            <div className={styles.section}>
                <h2 className={styles.sectionTitle}>Aperçu de l'Activité</h2>
                <motion.div
                    className={styles.chartContainer}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                >
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={chartData}
                            margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(255, 255, 255, 0.8)',
                                    backdropFilter: 'blur(10px)',
                                    borderRadius: '12px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                                }}
                            />
                            <Area type="monotone" dataKey="tasks" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorTasks)" />
                            <Area type="monotone" dataKey="active" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorActive)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>
        </div>
    );
};

export default Dashboard;
