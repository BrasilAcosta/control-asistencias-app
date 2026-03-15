import React, { useState } from 'react';
import { 
    Books, 
    Trophy, 
    PaintBrush, 
    UsersThree, 
    Briefcase, 
    Buildings, 
    ClipboardText,
    TrendUp,
    CalendarCheck
} from 'phosphor-react';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    BarChart,
    Bar,
    Legend
} from 'recharts';
import { dbService } from '../services/db';

// --- MOCK DATA FOR CHARTS (To be replaced with real data logic later if needed) ---
const academicData = [
    { month: 'Ene', promedio: 8.5, aprobacion: 92 },
    { month: 'Feb', promedio: 8.6, aprobacion: 94 },
    { month: 'Mar', promedio: 8.8, aprobacion: 95 },
    { month: 'Abr', promedio: 8.7, aprobacion: 93 },
    { month: 'May', promedio: 8.9, aprobacion: 97 },
    { month: 'Jun', promedio: 9.1, aprobacion: 98 },
];

const meetingData = [
    { name: 'Estudio', realizadas: 12, planeadas: 15 },
    { name: 'Trabajo', realizadas: 8, planeadas: 10 },
    { name: 'Consejo', realizadas: 3, planeadas: 5 },
    { name: 'Padres', realizadas: 20, planeadas: 24 },
];

// --- STYLES ---
const styles = {
    container: {
        padding: '24px',
        color: 'var(--text-color)',
        animation: 'fadeIn 0.5s ease-out'
    },
    header: {
        marginBottom: '32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    title: {
        margin: 0,
        fontSize: '2rem',
        fontWeight: 'bold',
        background: 'linear-gradient(45deg, var(--primary-color), #4CAF50)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '24px',
        marginBottom: '32px'
    },
    card: (color) => ({
        backgroundColor: 'var(--surface-color)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        cursor: 'pointer',
    }),
    cardIconWrapper: (color) => ({
        width: '48px',
        height: '48px',
        borderRadius: '12px',
        backgroundColor: `${color}20`,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: '16px'
    }),
    cardTitle: {
        fontSize: '1rem',
        color: 'var(--text-secondary)',
        margin: '0 0 8px 0',
        fontWeight: '500'
    },
    cardValue: {
        fontSize: '2rem',
        margin: 0,
        fontWeight: 'bold',
        color: 'var(--text-color)'
    },
    cardSubtitle: {
        fontSize: '0.85rem',
        color: 'var(--text-secondary)',
        margin: '4px 0 0 0'
    },
    trendBadge: (isPositive) => ({
        position: 'absolute',
        top: '24px',
        right: '24px',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        padding: '4px 8px',
        borderRadius: '12px',
        fontSize: '0.8rem',
        fontWeight: 'bold',
        backgroundColor: isPositive ? 'rgba(76, 175, 80, 0.1)' : 'rgba(244, 67, 54, 0.1)',
        color: isPositive ? '#4CAF50' : '#F44336'
    }),
    chartsSection: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '24px'
    },
    chartContainer: {
        backgroundColor: 'var(--surface-color)',
        borderRadius: '16px',
        padding: '24px',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)'
    },
    chartTitle: {
        marginTop: 0,
        marginBottom: '24px',
        fontSize: '1.2rem',
        color: 'var(--text-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    }
};

export default function SchoolDashboard() {
    const [hoveredCard, setHoveredCard] = useState(null);
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalAttendanceToday: 0,
        totalRetardosToday: 0,
        totalFaltasToday: 0,
        attendanceRate: 0,
        activeGroups: 0
    });
    const [loading, setLoading] = useState(true);

    React.useEffect(() => {
        const fetchStats = async () => {
            try {
                const students = await dbService.getStudents();
                const allAttendance = await dbService.getAllAttendance();
                
                const today = new Date().toISOString().split('T')[0];
                const attendanceToday = allAttendance.filter(a => a.date === today);
                
                const asistencias = attendanceToday.filter(a => a.status === 'A').length;
                const retardos = attendanceToday.filter(a => a.status === 'R').length;
                const faltas = attendanceToday.filter(a => a.status === 'F').length;
                
                const uniqueGroups = new Set(students.map(s => `${s.grado}-${s.grupo}`)).size;
                
                let rate = 0;
                if (students.length > 0) {
                    rate = ((asistencias + retardos) / students.length) * 100;
                }

                setStats({
                    totalStudents: students.length,
                    totalAttendanceToday: asistencias,
                    totalRetardosToday: retardos,
                    totalFaltasToday: faltas,
                    attendanceRate: rate.toFixed(1),
                    activeGroups: uniqueGroups
                });
            } catch (error) {
                console.error("Error fetching dashboard stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const dynamicCards = [
        { id: 'academic', title: 'Población Estudiantil', icon: UsersThree, color: '#4CAF50', value: stats.totalStudents.toString(), subtitle: 'Alumnos Inscritos', trend: '100%' },
        { id: 'sports', title: 'Índice de Asistencia', icon: TrendUp, color: '#2196F3', value: `${stats.attendanceRate}%`, subtitle: 'El día de hoy', trend: '+1%' },
        { id: 'cultural', title: 'Asistencias Hoy', icon: Books, color: '#4CAF50', value: stats.totalAttendanceToday.toString(), subtitle: 'Registros a tiempo', trend: 'Hoy' },
        { id: 'study_meetings', title: 'Retardos Hoy', icon: ClipboardText, color: '#FF9800', value: stats.totalRetardosToday.toString(), subtitle: 'Llegadas tarde', trend: 'Atención' },
        { id: 'work_meetings', title: 'Faltas Hoy', icon: Briefcase, color: '#F44336', value: stats.totalFaltasToday.toString(), subtitle: 'Ausencias', trend: 'Revisar' },
        { id: 'admin', title: 'Grupos Activos', icon: Buildings, color: '#9C27B0', value: stats.activeGroups.toString(), subtitle: 'En sistema', trend: '---' },
    ];

    return (
        <div style={styles.container} className="school-dashboard">
            <style>
                {`
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .school-dashboard-card:hover {
                        transform: translateY(-5px);
                        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
                        border-color: rgba(255, 255, 255, 0.1);
                    }
                `}
            </style>

            <div style={styles.header}>
                <h1 style={styles.title}>
                    <Buildings weight="duotone" />
                    Panel de Control Escolar
                </h1>
                <div style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CalendarCheck size={20} />
                    <span>Ciclo 2026-1</span>
                </div>
            </div>

            {/* KPI Cards Grid */}
            <div style={styles.grid}>
                {loading ? <p>Cargando estadísticas en tiempo real...</p> : dynamicCards.map((card, index) => {
                    const Icon = card.icon;
                    const isPositiveTrend = !card.trend.startsWith('-');
                    
                    return (
                        <div 
                            key={card.id} 
                            style={{
                                ...styles.card(card.color),
                                animationDelay: `${index * 0.1}s`
                            }}
                            className="school-dashboard-card"
                            onMouseEnter={() => setHoveredCard(card.id)}
                            onMouseLeave={() => setHoveredCard(null)}
                        >
                            <div style={styles.cardIconWrapper(card.color)}>
                                <Icon size={24} color={card.color} weight="duotone" />
                            </div>
                            
                            <h3 style={styles.cardTitle}>{card.title}</h3>
                            <p style={styles.cardValue}>{card.value}</p>
                            <p style={styles.cardSubtitle}>{card.subtitle}</p>
                            
                            <div style={styles.trendBadge(isPositiveTrend)}>
                                {isPositiveTrend ? <TrendUp weight="bold" /> : null}
                                {card.trend}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts Section */}
            <div style={styles.chartsSection}>
                {/* Academic Progress Chart */}
                <div style={styles.chartContainer}>
                    <h3 style={styles.chartTitle}>
                        <Books size={24} color="#4CAF50" weight="duotone" />
                        Rendimiento Académico
                    </h3>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={academicData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorPromedio" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#4CAF50" stopOpacity={0.8}/>
                                        <stop offset="95%" stopColor="#4CAF50" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="month" stroke="var(--text-secondary)" />
                                <YAxis stroke="var(--text-secondary)" domain={['dataMin - 1', 'dataMax + 0.5']} />
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                                    itemStyle={{ color: 'var(--text-color)' }}
                                />
                                <Area type="monotone" dataKey="promedio" stroke="#4CAF50" fillOpacity={1} fill="url(#colorPromedio)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Meetings Chart */}
                <div style={styles.chartContainer}>
                    <h3 style={styles.chartTitle}>
                        <UsersThree size={24} color="#2196F3" weight="duotone" />
                        Cumplimiento de Reuniones
                    </h3>
                    <div style={{ height: 300 }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={meetingData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                                <YAxis stroke="var(--text-secondary)" />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                />
                                <Legend />
                                <Bar dataKey="planeadas" fill="var(--border-color)" radius={[4, 4, 0, 0]} name="Planeadas" />
                                <Bar dataKey="realizadas" fill="#2196F3" radius={[4, 4, 0, 0]} name="Realizadas" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
