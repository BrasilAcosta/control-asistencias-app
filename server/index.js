const express = require('express');
const cors = require('cors');
const { GoogleSpreadsheet } = require('google-spreadsheet');
const { JWT } = require('google-auth-library');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// --- CONFIGURACIÓN GOOGLE SHEETS ---
let creds;
try {
    if (process.env.GOOGLE_CREDENTIALS) {
        // En Producción (Render) usará Variable de Entorno
        creds = JSON.parse(process.env.GOOGLE_CREDENTIALS);
        console.log('✅ Credenciales de Google obtenidas del ENTORNO (Producción).');
    } else {
        // En Local usará el archivo local
        const credsPath = path.join(__dirname, '..', '..', 'credenciales.json');
        creds = JSON.parse(fs.readFileSync(credsPath, 'utf8'));
        console.log('✅ Credenciales de Google cargadas del archivo local.');
    }
} catch (error) {
    console.error('❌ Error general con las credenciales de Google.', error.message);
    process.exit(1);
}

const SPREADSHEET_ID = '1YN0-0wTwj6nvyvMyLcIu1js8l1r8I5WR94W1jkICsfk';

const serviceAccountAuth = new JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

let doc;
let docInitialized = false;

async function initGoogleSheets() {
    try {
        doc = new GoogleSpreadsheet(SPREADSHEET_ID, serviceAccountAuth);
        await doc.loadInfo(); 
        console.log(`✅ Conectado a Google Sheets: '${doc.title}'`);
        
        // Ensure required sheets exist
        let studentsSheet = doc.sheetsByTitle['Alumnos'];
        if (!studentsSheet) {
            console.log('Creando hoja "Alumnos"...');
            studentsSheet = await doc.addSheet({ title: 'Alumnos', headerValues: ['id', 'nombre', 'grado', 'grupo', 'especialidad', 'materia', 'institution'] });
        }

        let attendanceSheet = doc.sheetsByTitle['Asistencias'];
        if (!attendanceSheet) {
            console.log('Creando hoja "Asistencias"...');
            attendanceSheet = await doc.addSheet({ title: 'Asistencias', headerValues: ['id', 'studentId', 'date', 'status', 'observation', 'timestamp'] });
        }
        
        docInitialized = true;
    } catch (e) {
        console.error('❌ Error al conectar a Google Sheets:', e.message);
    }
}

// Ensure init before processing requests
app.use(async (req, res, next) => {
    if (!docInitialized) await initGoogleSheets();
    if (!docInitialized) return res.status(500).json({ error: 'No se pudo conectar a Google Sheets' });
    next();
});

// --- RUTAS API ---

// Ping Test
app.get('/api/ping', (req, res) => res.json({ message: 'pong', sheetTitle: doc.title }));

// 1. Obtener Alumnos
app.get('/api/students', async (req, res) => {
    try {
        const sheet = doc.sheetsByTitle['Alumnos'];
        const rows = await sheet.getRows();
        const students = rows.map(row => ({
            id: row.get('id'),
            nombre: row.get('nombre'),
            grado: row.get('grado'),
            grupo: row.get('grupo'),
            especialidad: row.get('especialidad'),
            materia: row.get('materia'),
            institution: row.get('institution')
        }));
        res.json(students);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// 2. Guardar Alumnos (Carga masiva)
app.post('/api/students/bulk', async (req, res) => {
    try {
        const { students } = req.body; // array of objects
        if (!students || !Array.isArray(students)) return res.status(400).json({ error: 'Invalid data' });

        const sheet = doc.sheetsByTitle['Alumnos'];
        // Append all rows at once to save API quotas
        const rowsToAdd = students.map(s => ({
            id: s.id,
            nombre: s.nombre,
            grado: s.grado || '',
            grupo: s.grupo || '',
            especialidad: s.especialidad || '',
            materia: s.materia || '',
            institution: s.institution || ''
        }));

        await sheet.addRows(rowsToAdd);
        res.json({ message: `${rowsToAdd.length} alumnos importados` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// 3. Obtener Asistencias (De una fecha)
app.get('/api/attendance', async (req, res) => {
    try {
        const { date } = req.query; // e.g. ?date=2026-03-14
        const sheet = doc.sheetsByTitle['Asistencias'];
        const rows = await sheet.getRows();
        
        let targetRows = rows;
        if (date) {
            targetRows = rows.filter(row => row.get('date') === date);
        }

        const attendance = targetRows.map(row => ({
            id: row.get('id'),
            studentId: row.get('studentId'),
            date: row.get('date'),
            status: row.get('status'),
            observation: row.get('observation'),
            timestamp: row.get('timestamp')
        }));
        res.json(attendance);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// 4. Guardar/Actualizar Asistencia (Una sola)
app.post('/api/attendance', async (req, res) => {
    try {
        const record = req.body;
        // Check if required fields exist
        if (!record.studentId || !record.date) return res.status(400).json({ error: 'Faltan campos' });
        
        const recordId = `${record.studentId}_${record.date}`;
        
        const sheet = doc.sheetsByTitle['Asistencias'];
        const rows = await sheet.getRows();
        const existingRow = rows.find(row => row.get('id') === recordId);

        if (existingRow) {
            // Update
            existingRow.set('status', record.status || '');
            existingRow.set('observation', record.observation || '');
            existingRow.set('timestamp', new Date().toISOString());
            await existingRow.save();
        } else {
            // Insert
            await sheet.addRow({
                id: recordId,
                studentId: record.studentId,
                date: record.date,
                status: record.status || '',
                observation: record.observation || '',
                timestamp: new Date().toISOString()
            });
        }
        res.json({ message: 'Asistencia guardada' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

// 5. Borrar todo (ResetApp)
app.delete('/api/reset', async (req, res) => {
    try {
        // Obtenemos los data bounds
        const studentsSheet = doc.sheetsByTitle['Alumnos'];
        const attendanceSheet = doc.sheetsByTitle['Asistencias'];

        if (studentsSheet.rowCount > 1) await studentsSheet.clearRows();
        if (attendanceSheet.rowCount > 1) await attendanceSheet.clearRows();

        res.json({ message: 'Datos borrados' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, async () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
    await initGoogleSheets();
});
