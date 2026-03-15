import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { List, Upload, Student, ChalkboardTeacher, DownloadSimple, Trash, Buildings } from 'phosphor-react';
import { dbService } from './services/db';
import { utils, writeFile } from 'xlsx-js-style';
import Dashboard from './components/Dashboard';
import Importer from './components/Importer';
import Analytics from './components/Analytics';
import StudentManager from './components/StudentManager';
import SchoolDashboard from './components/SchoolDashboard';
import './index.css';

function NavLink({ to, icon: Icon, label }) {
  const location = useLocation();
  const isActive = location.pathname === to;

  return (
    <Link to={to} style={{
      display: 'flex',
      alignItems: 'center',
      padding: '12px 16px',
      textDecoration: 'none',
      color: isActive ? 'var(--primary-color)' : 'var(--text-color)',
      backgroundColor: isActive ? 'rgba(187, 134, 252, 0.12)' : 'transparent',
      borderRadius: '8px',
      marginBottom: '8px',
      fontWeight: isActive ? '600' : '400',
      transition: 'background-color 0.2s'
    }}
      onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)' }}
      onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.backgroundColor = 'transparent' }}
    >
      <Icon size={24} weight={isActive ? "fill" : "regular"} style={{ marginRight: '12px' }} />
      <span>{label}</span>
    </Link>
  );
}

function Layout() {
  const [exporting, setExporting] = useState(false);
  const [institutions, setInstitutions] = useState([]);
  const [selectedInstitution, setSelectedInstitution] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        const students = await dbService.getStudents();
        if (students && Array.isArray(students)) {
          const uniqueInsts = [...new Set(students.map(s => s.institution).filter(Boolean))].sort();
          setInstitutions(uniqueInsts);
          if (uniqueInsts.length > 0 && !selectedInstitution) {
            setSelectedInstitution(uniqueInsts[0]);
          }
        }
      } catch (error) {
        console.error("Error fetching institutions:", error);
      }
    };
    fetchInstitutions();
  }, [location.pathname]);

  const handleReset = async () => {
    if (window.confirm("¿Estás seguro de que quieres BORRAR TODOS LOS DATOS? Esta acción no se puede deshacer.")) {
      try {
        await dbService.clearAllData();
        setInstitutions([]);
        setSelectedInstitution('');
        alert("Aplicación reiniciada correctamente.");
        navigate('/import');
        window.location.reload();
      } catch (e) {
        console.error("Error resetting data:", e);
        alert("Error al reiniciar datos.");
      }
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const allAttendance = await dbService.getAllAttendance();
      const allStudents = await dbService.getStudents();

      const studentsToExport = selectedInstitution
        ? allStudents.filter(s => s.institution === selectedInstitution)
        : allStudents;

      if (studentsToExport.length === 0) {
        alert("No hay datos para exportar.");
        setExporting(false);
        return;
      }

      // 1. Group students by 'Grupo'
      const studentsByGroup = {};
      studentsToExport.forEach(s => {
        const groupKey = s.grupo || 'Sin Grupo';
        if (!studentsByGroup[groupKey]) {
          studentsByGroup[groupKey] = [];
        }
        studentsByGroup[groupKey].push(s);
      });

      // 2. Prepare Attendance Map
      const attendanceByStudent = {};
      allAttendance.forEach(record => {
        if (!attendanceByStudent[record.studentId]) {
          attendanceByStudent[record.studentId] = {};
        }
        attendanceByStudent[record.studentId][record.date] = record.status;
      });

      // 3. Get all unique dates sorted
      const allDates = [...new Set(allAttendance.map(r => r.date))].sort();

      const wb = utils.book_new();

      // 4. Create a sheet for each group
      for (const groupName of Object.keys(studentsByGroup)) {
        let groupStudents = studentsByGroup[groupName];

        // Sort alphabetically by name
        groupStudents.sort((a, b) => a.nombre.localeCompare(b.nombre));

        const header = ['Nombre', 'Carrera', 'Grupo', 'Materia', ...allDates];
        const data = [header]; // Mutable array for styles

        groupStudents.forEach(student => {
          const row = [
            student.nombre,
            student.especialidad || '', // Use especialidad for Carrera
            student.grupo,
            student.materia
          ];
          allDates.forEach(date => {
            const status = attendanceByStudent[student.id]?.[date] || '';
            row.push(status);
          });
          data.push(row);
        });

        const ws = utils.aoa_to_sheet(data);

        // 5. Apply Styles
        const colors = {
          'A': { fill: { fgColor: { rgb: "4CAF50" } }, font: { color: { rgb: "FFFFFF" } } },
          'F': { fill: { fgColor: { rgb: "F44336" } }, font: { color: { rgb: "FFFFFF" } } },
          'R': { fill: { fgColor: { rgb: "FFC107" } }, font: { color: { rgb: "000000" } } },
          'C': { fill: { fgColor: { rgb: "2196F3" } }, font: { color: { rgb: "FFFFFF" } } },
          'J': { fill: { fgColor: { rgb: "FF9800" } }, font: { color: { rgb: "FFFFFF" } } },
          'P': { fill: { fgColor: { rgb: "9C27B0" } }, font: { color: { rgb: "FFFFFF" } } },
          'Header': { font: { bold: true }, fill: { fgColor: { rgb: "EEEEEE" } } }
        };

        const range = utils.decode_range(ws['!ref']);
        for (let R = range.s.r; R <= range.e.r; ++R) {
          for (let C = range.s.c; C <= range.e.c; ++C) {
            const cellAddress = utils.encode_cell({ r: R, c: C });
            if (!ws[cellAddress]) continue;

            if (R === 0) {
              ws[cellAddress].s = colors.Header;
              continue;
            }
            if (C >= 4) {
              const val = ws[cellAddress].v;
              if (colors[val]) {
                ws[cellAddress].s = colors[val];
              }
            }
          }
        }

        ws['!cols'] = [
          { wch: 30 }, { wch: 10 }, { wch: 10 }, { wch: 20 },
          ...allDates.map(() => ({ wch: 5 }))
        ];

        utils.book_append_sheet(wb, ws, groupName);
      }

      writeFile(wb, `Reporte_${selectedInstitution || 'Asistencias'}_${new Date().toISOString().split('T')[0]}.xlsx`);
      setExporting(false);

    } catch (error) {
      console.error("Error exporting:", error);
      alert("Error al exportar.");
      setExporting(false);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100%', flexDirection: 'row' }}>
      {/* Sidebar */}
      <nav style={{
        width: '240px',
        backgroundColor: 'var(--surface-color)',
        borderRight: '1px solid var(--border-color)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
      }}>
        <div style={{ marginBottom: '32px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ChalkboardTeacher size={32} color="var(--primary-color)" />
          <h2 style={{ margin: 0, fontSize: '1.2rem', color: 'var(--primary-color)' }}>Asistencias</h2>
        </div>

        {institutions.length > 0 && (
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '4px' }}>Institución:</label>
            <select
              value={selectedInstitution}
              onChange={(e) => setSelectedInstitution(e.target.value)}
              style={{
                width: '100%',
                padding: '8px',
                borderRadius: '4px',
                border: '1px solid var(--border-color)',
                backgroundColor: 'var(--input-bg)',
                color: 'var(--text-color)'
              }}
            >
              {institutions.map(inst => (
                <option key={inst} value={inst}>{inst}</option>
              ))}
              <option value="">Todas</option>
            </select>
          </div>
        )}

        <NavLink to="/school-dashboard" icon={Buildings} label="Panel Escolar" />
        <NavLink to="/" icon={List} label="Pasar Asistencia" />
        <NavLink to="/students" icon={Student} label="Gestionar Alumnos" />
        <NavLink to="/analytics" icon={ChalkboardTeacher} label="Estadísticas" />
        <NavLink to="/import" icon={Upload} label="Importar Alumnos" />

        <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={handleExport}
            disabled={exporting}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px 16px',
              width: '100%',
              border: 'none',
              backgroundColor: 'transparent',
              color: 'var(--text-color)',
              cursor: 'pointer',
              borderRadius: '8px',
              textAlign: 'left',
              opacity: exporting ? 0.6 : 1
            }}
            className="btn-sidebar"
          >
            <DownloadSimple size={24} style={{ marginRight: '12px' }} />
            <span>{exporting ? 'Exportando...' : 'Exportar Excel'}</span>
          </button>

          <button
            onClick={handleReset}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '12px 16px',
              width: '100%',
              border: 'none',
              backgroundColor: 'transparent',
              color: '#F44336',
              cursor: 'pointer',
              borderRadius: '8px',
              textAlign: 'left'
            }}
            className="btn-sidebar"
          >
            <Trash size={24} style={{ marginRight: '12px' }} />
            <span>Reiniciar App</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ flex: 1, overflow: 'auto', padding: '24px' }}>
        <Routes>
          <Route path="/school-dashboard" element={<SchoolDashboard />} />
          <Route path="/" element={<Dashboard institutionFilter={selectedInstitution} />} />
          <Route path="/students" element={<StudentManager />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/import" element={<Importer />} />
        </Routes>
      </main>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Layout />
    </Router>
  );
}

export default App;
