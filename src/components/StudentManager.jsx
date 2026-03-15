import React, { useState, useEffect } from 'react';
import { dbService } from '../services/db';
import { Trash, Pencil, Plus, UserPlus } from 'phosphor-react';

export default function StudentManager() {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        nombre: '',
        especialidad: '',
        grado: '',
        grupo: '',
        materia: '',
        institution: ''
    });

    useEffect(() => {
        loadStudents();
    }, []);

    const loadStudents = async () => {
        setLoading(true);
        const data = await dbService.getStudents();
        setStudents(data.sort((a, b) => a.nombre.localeCompare(b.nombre)));
        setLoading(false);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await dbService.updateStudent({ ...formData, id: editingId });
            } else {
                await dbService.addStudent({ ...formData, id: crypto.randomUUID() });
            }
            setIsAdding(false);
            setEditingId(null);
            setFormData({ nombre: '', especialidad: '', grado: '', grupo: '', materia: '', institution: '' });
            loadStudents();
        } catch (error) {
            console.error("Error saving student:", error);
            alert("Error al guardar alumno.");
        }
    };

    const handleEdit = (student) => {
        setFormData(student);
        setEditingId(student.id);
        setIsAdding(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("¿Estás seguro de que quieres eliminar a este alumno? Se borrará también su historial de asistencia.")) {
            await dbService.deleteStudent(id);
            loadStudents();
        }
    };

    if (loading) return <div style={{ padding: '20px' }}>Cargando alumnos...</div>;

    return (
        <div style={{ color: 'var(--text-color)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h1 style={{ margin: 0 }}>Gestión de Alumnos</h1>
                <button
                    onClick={() => { setIsAdding(!isAdding); setEditingId(null); setFormData({ nombre: '', especialidad: '', grado: '', grupo: '', materia: '', institution: '' }); }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        backgroundColor: 'var(--primary-color)',
                        color: '#000',
                        border: 'none',
                        padding: '10px 16px',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                    }}
                >
                    <UserPlus size={20} />
                    {isAdding ? 'Cerrar Formulario' : 'Nuevo Alumno'}
                </button>
            </div>

            {isAdding && (
                <div style={{ backgroundColor: 'var(--surface-color)', padding: '20px', borderRadius: '12px', border: '1px solid var(--border-color)', marginBottom: '24px' }}>
                    <h3>{editingId ? 'Editar Alumno' : 'Dar de Alta Nuevo Alumno'}</h3>
                    <form onSubmit={handleSave} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>Nombre Completo:</label>
                            <input required type="text" value={formData.nombre} onChange={e => setFormData({ ...formData, nombre: e.target.value })} style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>Institución:</label>
                            <input required type="text" value={formData.institution} onChange={e => setFormData({ ...formData, institution: e.target.value })} style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>Carrera/Especialidad:</label>
                            <input type="text" value={formData.especialidad} onChange={e => setFormData({ ...formData, especialidad: e.target.value })} style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>Materia:</label>
                            <input type="text" value={formData.materia} onChange={e => setFormData({ ...formData, materia: e.target.value })} style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>Grado:</label>
                            <input type="text" value={formData.grado} onChange={e => setFormData({ ...formData, grado: e.target.value })} style={inputStyle} />
                        </div>
                        <div>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>Grupo:</label>
                            <input type="text" value={formData.grupo} onChange={e => setFormData({ ...formData, grupo: e.target.value })} style={inputStyle} />
                        </div>
                        <div style={{ gridColumn: 'span 2', display: 'flex', gap: '12px', marginTop: '8px' }}>
                            <button type="submit" className="btn" style={{ backgroundColor: 'var(--primary-color)', color: '#000', border: 'none' }}>Guardar</button>
                            <button type="button" onClick={() => setIsAdding(false)} className="btn">Cancelar</button>
                        </div>
                    </form>
                </div>
            )}

            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'var(--surface-color)', borderRadius: '12px', overflow: 'hidden' }}>
                    <thead style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                        <tr>
                            <th style={thStyle}>Nombre</th>
                            <th style={thStyle}>Institución</th>
                            <th style={thStyle}>Grupo/Carrera</th>
                            <th style={thStyle}>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map(s => (
                            <tr key={s.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                <td style={tdStyle}>{s.nombre}</td>
                                <td style={tdStyle}>{s.institution}</td>
                                <td style={tdStyle}>
                                    <div style={{ fontSize: '0.9rem' }}>{s.grado}-{s.grupo}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{s.especialidad}</div>
                                </td>
                                <td style={tdStyle}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <button onClick={() => handleEdit(s)} title="Editar" style={actionBtnStyle}>
                                            <Pencil size={18} />
                                        </button>
                                        <button onClick={() => handleDelete(s.id)} title="Eliminar" style={{ ...actionBtnStyle, color: 'var(--error-color)' }}>
                                            <Trash size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const inputStyle = {
    width: '100%',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--input-bg)',
    color: 'var(--text-color)'
};

const thStyle = { padding: '16px', textAlign: 'left', fontWeight: '600' };
const tdStyle = { padding: '16px' };
const actionBtnStyle = {
    backgroundColor: 'transparent',
    border: '1px solid var(--border-color)',
    color: 'var(--text-color)',
    padding: '6px',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
};
