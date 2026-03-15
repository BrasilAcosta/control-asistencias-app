import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Trophy, Warning } from 'phosphor-react';

export default function Analytics() {
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            const s = await dbService.getStudents();
            const a = await dbService.getAllAttendance();
            setStudents(s);
            setAttendance(a);
            setLoading(false);
        };
        loadData();
    }, []);

    if (loading) return <div style={{ padding: '20px', color: 'var(--text-color)' }}>Cargando estadísticas...</div>;

    // 1. Top Absences
    const absenceCounts = {};
    attendance.forEach(r => {
        if (r.status === 'F') {
            absenceCounts[r.studentId] = (absenceCounts[r.studentId] || 0) + 1;
        }
    });

    const topAbsences = students
        .map(s => ({ ...s, absences: absenceCounts[s.id] || 0 }))
        .sort((a, b) => b.absences - a.absences)
        .slice(0, 5)
        .filter(s => s.absences > 0);

    // 2. Attendance Stats by Group
    const uniqueDates = [...new Set(attendance.map(r => r.date))];
    const totalDays = uniqueDates.length || 1; // Avoid division by zero

    const groups = [...new Set(students.map(s => s.grupo || 'Sin Grupo'))];

    const chartData = groups.map(groupName => {
        const groupStudents = students.filter(s => (s.grupo || 'Sin Grupo') === groupName);
        const studentIds = groupStudents.map(s => s.id);

        // Count total 'A' or 'R' (Asistencia/Retardo) as "Present"
        const presentCount = attendance.filter(r => studentIds.includes(r.studentId) && (r.status === 'A' || r.status === 'R')).length;
        // Total potential records = students in group * days with records
        const totalPotential = groupStudents.length * totalDays;

        const percentage = totalPotential > 0 ? (presentCount / totalPotential) * 100 : 0;

        return {
            name: groupName,
            Asistencia: Math.round(percentage)
        };
    });

    return (
        <div style={{ padding: '20px', color: 'var(--text-color)' }}>
            <h2 style={{ marginBottom: '24px' }}>Estadísticas de Asistencia</h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                {/* Top Absences Card */}
                <div style={{ backgroundColor: 'var(--surface-color)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', color: 'var(--error-color)' }}>
                        <Warning size={24} style={{ marginRight: '8px' }} />
                        <h3 style={{ margin: 0 }}>Top Faltas</h3>
                    </div>
                    {topAbsences.length === 0 ? (
                        <p style={{ color: 'var(--text-secondary)' }}>¡Felicidades! No hay alumnos con faltas registradas.</p>
                    ) : (
                        <ul style={{ listStyle: 'none', padding: 0 }}>
                            {topAbsences.map((s, index) => (
                                <li key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                                    <span style={{ fontSize: '0.9rem' }}>{index + 1}. {s.nombre}</span>
                                    <span style={{ fontWeight: 'bold', color: 'var(--error-color)' }}>{s.absences} faltas</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Chart Card */}
                <div style={{ backgroundColor: 'var(--surface-color)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', minHeight: '300px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', color: 'var(--primary-color)' }}>
                        <Trophy size={24} style={{ marginRight: '8px' }} />
                        <h3 style={{ margin: 0 }}>% Asistencia por Grupo</h3>
                    </div>
                    <div style={{ height: '250px', width: '100%' }}>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                                <YAxis stroke="var(--text-secondary)" domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: 'var(--surface-color)', borderColor: 'var(--border-color)', color: 'var(--text-color)' }}
                                    itemStyle={{ color: 'var(--text-color)' }}
                                    formatter={(value) => [`${value}%`, 'Asistencia']}
                                />
                                <Bar dataKey="Asistencia" fill="var(--primary-color)" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
