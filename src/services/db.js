const API_URL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3001/api`;

export const dbService = {
    async getStudents() {
        const response = await fetch(`${API_URL}/students`);
        if (!response.ok) throw new Error('Error al obtener alumnos');
        return response.json();
    },

    async addStudent(student) {
        // Para simplificar, usamos la misma ruta de bulk para uno solo encapsulándolo
        return this.addStudentsBulk([student]);
    },

    async addStudentsBulk(students) {
        const response = await fetch(`${API_URL}/students/bulk`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ students })
        });
        if (!response.ok) throw new Error('Error al guardar alumnos');
        return response.json();
    },

    async clearAllData() {
        const response = await fetch(`${API_URL}/reset`, { method: 'DELETE' });
        if (!response.ok) throw new Error('Error al resetear aplicación');
        return response.json();
    },

    async getAttendance(date) {
        const response = await fetch(`${API_URL}/attendance?date=${date}`);
        if (!response.ok) throw new Error('Error al obtener asistencias');
        return response.json();
    },

    async getAllAttendance() {
        const response = await fetch(`${API_URL}/attendance`);
        if (!response.ok) throw new Error('Error al obtener asistencias');
        return response.json();
    },

    async saveAttendance(record) {
        if (!record.id) {
            record.id = `${record.studentId}_${record.date}`;
        }
        const response = await fetch(`${API_URL}/attendance`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(record)
        });
        if (!response.ok) throw new Error('Error al guardar asistencia');
        return response.json();
    },

    async updateStudent(student) {
         // Same endpoint handles creation and updates in basic sheets
         return this.addStudent(student);
    },

    async deleteStudent(id) {
        // Todavía no implementado en el backend Sheets para no perder historial
        console.warn('Borrado de alumnos individual deshabilitado por política de registro histórico');
    }
};
