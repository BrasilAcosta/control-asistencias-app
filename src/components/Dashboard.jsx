import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';

export default function Dashboard({ institutionFilter }) {
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

    // Filtering state
    const [filterCarrera, setFilterCarrera] = useState('');
    const [filterGroup, setFilterGroup] = useState('');
    const [filterSubject, setFilterSubject] = useState('');

    useEffect(() => {
        loadData();
    }, [date]);

    async function loadData() {
        setLoading(true);
        try {
            const [studentsData, attendanceData] = await Promise.all([
                dbService.getStudents(),
                dbService.getAttendance(date)
            ]);

            setStudents(studentsData);

            // Convert attendance array to map for easy lookup: { studentId: record }
            const attMap = {};
            attendanceData.forEach(record => {
                attMap[record.studentId] = record;
            });
            setAttendance(attMap);

        } catch (error) {
            console.error("Error loading data:", error);
        } finally {
            setLoading(false);
        }
    }

    const handleStatusChange = async (student, status) => {
        const record = {
            id: `${student.id}_${date}`,
            studentId: student.id,
            date: date,
            status: status,
            observation: attendance[student.id]?.observation || ''
        };

        // Optimistic update
        setAttendance(prev => ({
            ...prev,
            [student.id]: record
        }));

        await dbService.saveAttendance(record);
    };

    const handleObservationChange = async (student, observation) => {
        const currentRecord = attendance[student.id] || {
            id: `${student.id}_${date}`,
            studentId: student.id,
            date: date,
            status: '', // Default status if logic requires it, or keep empty
        };

        const record = { ...currentRecord, observation };

        setAttendance(prev => ({
            ...prev,
            [student.id]: record
        }));

        // Debounce save preferred, but direct save for now
        await dbService.saveAttendance(record);
    };

    // Filter Logic
    const studentsInInstitution = institutionFilter
        ? students.filter(s => s.institution === institutionFilter)
        : students;

    const carreras = [...new Set(studentsInInstitution.map(s => s.especialidad || 'Sin Carrera').filter(Boolean))].sort();
    const groups = [...new Set(studentsInInstitution.map(s => s.grupo).filter(Boolean))].sort();
    const subjects = [...new Set(studentsInInstitution.map(s => s.materia).filter(Boolean))].sort();

    const filteredStudents = studentsInInstitution
        .filter(s => {
            return (
                (!filterCarrera || (s.especialidad || 'Sin Carrera') === filterCarrera) &&
                (!filterGroup || s.grupo === filterGroup) &&
                (!filterSubject || s.materia === filterSubject)
            );
        })
        .sort((a, b) => a.nombre.localeCompare(b.nombre));

    return (
        <div>
            <div style={{ display: 'flex', gap: '8px' }}>
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    style={{
                        padding: '8px',
                        borderRadius: '4px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--input-bg)',
                        color: 'var(--text-color)'
                    }}
                />
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '16px' }}>
                <select value={filterCarrera} onChange={e => setFilterCarrera(e.target.value)} style={{ padding: '8px', borderRadius: '4px', backgroundColor: 'var(--input-bg)', color: 'var(--text-color)', border: '1px solid var(--border-color)' }}>
                    <option value="">Todas las Carreras</option>
                    {carreras.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={filterGroup} onChange={e => setFilterGroup(e.target.value)} style={{ padding: '8px', borderRadius: '4px', backgroundColor: 'var(--input-bg)', color: 'var(--text-color)', border: '1px solid var(--border-color)' }}>
                    <option value="">Todos los Grupos</option>
                    {groups.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ padding: '8px', borderRadius: '4px', backgroundColor: 'var(--input-bg)', color: 'var(--text-color)', border: '1px solid var(--border-color)' }}>
                    <option value="">Todas las Materias</option>
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {
                loading ? (
                    <p>Cargando...</p>
                ) : students.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                        <p>No hay alumnos registrados.</p>
                        <p>Ve a "Importar Alumnos" para cargar tu lista.</p>
                    </div>
                ) : filteredStudents.length === 0 ? (
                    <p style={{ color: 'var(--text-secondary)' }}>No hay alumnos que coincidan con los filtros.</p>
                ) : (
                    <div style={{ overflowX: 'auto', marginTop: '20px' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--surface-color)', borderRadius: '8px', overflow: 'hidden' }}>
                            <thead style={{ backgroundColor: '#2c2c2c' }}>
                                <tr>
                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--text-color)' }}>Nombre</th>
                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--text-color)' }}>Info</th>
                                    <th style={{ padding: '12px', textAlign: 'center', color: 'var(--text-color)' }}>Asistencia</th>
                                    <th style={{ padding: '12px', textAlign: 'left', color: 'var(--text-color)' }}>Observaciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStudents.map(student => {
                                    const status = attendance[student.id]?.status;
                                    return (
                                        <tr key={student.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '12px', color: 'var(--text-color)' }}>
                                                <div style={{ fontWeight: 500 }}>{student.nombre}</div>
                                            </td>
                                            <td style={{ padding: '12px', fontSize: '0.9em', color: 'var(--text-secondary)' }}>
                                                {student.grado}-{student.grupo} <br /> {student.materia}
                                            </td>
                                            <td style={{ padding: '12px', textAlign: 'center' }}>
                                                <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                                    {[
                                                        { code: 'A', color: 'var(--status-a)', label: 'Asistencia' },
                                                        { code: 'F', color: 'var(--status-f)', label: 'Falta' },
                                                        { code: 'R', color: 'var(--status-r)', label: 'Retardo' },
                                                        { code: 'C', color: 'var(--status-c)', label: 'Comisión' },
                                                        { code: 'J', color: 'var(--status-j)', label: 'Justificación' },
                                                        { code: 'P', color: 'var(--status-p)', label: 'Permiso' }
                                                    ].map(type => (
                                                        <button
                                                            key={type.code}
                                                            onClick={() => handleStatusChange(student, type.code)}
                                                            title={type.label}
                                                            style={{
                                                                padding: '6px',
                                                                minWidth: '32px',
                                                                height: '32px',
                                                                borderRadius: '4px',
                                                                border: 'none',
                                                                cursor: 'pointer',
                                                                fontWeight: 'bold',
                                                                color: '#000', // Black text for contrast on bright buttons
                                                                backgroundColor: status === type.code ? type.color : '#333',
                                                                opacity: status && status !== type.code ? 0.3 : 1,
                                                                transform: status === type.code ? 'scale(1.1)' : 'scale(1)',
                                                                transition: 'all 0.2s',
                                                                boxShadow: status === type.code ? `0 0 8px ${type.color}` : 'none'
                                                            }}
                                                        >
                                                            {type.code}
                                                        </button>
                                                    ))}
                                                </div>
                                            </td>
                                            <td style={{ padding: '12px' }}>
                                                <input
                                                    type="text"
                                                    placeholder="..."
                                                    value={attendance[student.id]?.observation || ''}
                                                    onChange={(e) => handleObservationChange(student, e.target.value)}
                                                    style={{
                                                        width: '100%',
                                                        padding: '6px',
                                                        borderRadius: '4px',
                                                        border: '1px solid var(--border-color)',
                                                        backgroundColor: 'var(--input-bg)',
                                                        color: 'var(--text-color)'
                                                    }}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )
            }
        </div >
    );
}
