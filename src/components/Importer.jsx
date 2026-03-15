import React, { useState } from 'react';
import { UploadSimple } from 'phosphor-react';
import { read, utils } from 'xlsx';
import { dbService } from '../services/db';
import { useNavigate } from 'react-router-dom';

export default function Importer() {
    const [dragging, setDragging] = useState(false);
    const [importing, setImporting] = useState(false);
    const [institution, setInstitution] = useState('');
    const navigate = useNavigate();

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragging(true);
    };

    const handleDragLeave = () => {
        setDragging(false);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        setDragging(false);

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFile(files[0]);
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (file) => {
        if (!institution.trim()) {
            alert("Por favor, ingresa el nombre de la institución.");
            return;
        }

        setImporting(true);
        try {
            const arrayBuffer = await file.arrayBuffer();
            const wb = read(arrayBuffer);
            const ws = wb.Sheets[wb.SheetNames[0]];
            const data = utils.sheet_to_json(ws);

            console.log("Parsed data:", data);

            const students = data.map((row) => {
                // Case-insensitive key lookup
                const keys = Object.keys(row);
                const getKey = (k) => keys.find(key => key.toLowerCase().includes(k.toLowerCase()));

                return {
                    id: crypto.randomUUID(),
                    nombre: row[getKey('nombre')] || row[getKey('alumno')] || 'Sin Nombre',
                    grado: row[getKey('grado')] || '',
                    grupo: row[getKey('grupo')] || '',
                    materia: row[getKey('materia')] || '',
                    especialidad: row[getKey('especialidad')] || row[getKey('carrera')] || '',
                    institution: institution.trim()
                };
            }).filter(s => s.nombre !== 'Sin Nombre');

            if (students.length > 0) {
                await dbService.addStudentsBulk(students);
                alert(`¡${students.length} alumnos importados para ${institution}!`);
                navigate('/');
            } else {
                alert('No se encontraron alumnos válidos (buscando columna "Nombre" o "Alumno").');
            }

        } catch (e) {
            console.error("Error processing file:", e);
            alert("Error al procesar el archivo. Asegúrate de que es un Excel/CSV válido.");
        } finally {
            setImporting(false);
        }
    };

    return (
        <div>
            <h1>Importar Datos</h1>

            <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: 'var(--text-color)' }}>Nombre de la Institución:</label>
                <input
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="Ej. Universidad Tecnológica"
                    style={{
                        width: '100%',
                        padding: '10px',
                        borderRadius: '4px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--input-bg)',
                        color: 'var(--text-color)'
                    }}
                />
            </div>

            <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{
                    border: `2px dashed ${dragging ? 'var(--primary-color)' : 'var(--border-color)'}`,
                    borderRadius: '12px',
                    padding: '40px',
                    textAlign: 'center',
                    backgroundColor: dragging ? 'rgba(187, 134, 252, 0.1)' : 'var(--surface-color)',
                    transition: 'all 0.2s',
                    cursor: importing ? 'wait' : 'pointer',
                    opacity: importing ? 0.7 : 1
                }}
            >
                <UploadSimple size={48} color={dragging ? 'var(--primary-color)' : 'var(--text-secondary)'} />
                <p style={{ marginTop: '16px', fontSize: '1.1rem', color: 'var(--text-secondary)' }}>
                    {importing ? 'Procesando archivo...' : 'Arrastra tu archivo Excel o CSV aquí'}
                </p>
                {!importing && (
                    <>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>o</p>
                        <label className="btn" style={{ display: 'inline-block', marginTop: '8px' }}>
                            Seleccionar Archivo
                            <input type="file" onChange={handleFileChange} accept=".csv, .xlsx, .xls" style={{ display: 'none' }} disabled={importing} />
                        </label>
                    </>
                )}
            </div>

            <div style={{ marginTop: '32px' }}>
                <h3>Instrucciones</h3>
                <p style={{ color: 'var(--text-secondary)' }}>El archivo Excel debe tener encabezados en la primera fila. Ejemplo:</p>
                <table style={{ borderCollapse: 'collapse', width: '100%', maxWidth: '500px', fontSize: '0.9rem', color: 'var(--text-color)' }}>
                    <thead>
                        <tr style={{ backgroundColor: 'var(--input-bg)', textAlign: 'left' }}>
                            <th style={{ padding: '8px', border: '1px solid var(--border-color)' }}>Nombre</th>
                            <th style={{ padding: '8px', border: '1px solid var(--border-color)' }}>Grado</th>
                            <th style={{ padding: '8px', border: '1px solid var(--border-color)' }}>Grupo</th>
                            <th style={{ padding: '8px', border: '1px solid var(--border-color)' }}>Materia</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td style={{ padding: '8px', border: '1px solid var(--border-color)' }}>Juan Pérez</td>
                            <td style={{ padding: '8px', border: '1px solid var(--border-color)' }}>1</td>
                            <td style={{ padding: '8px', border: '1px solid var(--border-color)' }}>A</td>
                            <td style={{ padding: '8px', border: '1px solid var(--border-color)' }}>Matemáticas</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}
