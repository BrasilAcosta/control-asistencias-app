import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChalkboardTeacher, LockKey, User, SignIn } from 'phosphor-react';

export default function Login({ onLogin }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Simple hardcoded authentication for now
        setTimeout(() => {
            if (username === 'admin' && password === 'Asistencias2026') {
                onLogin(true);
                navigate('/');
            } else {
                setError('Usuario o contraseña incorrectos.');
                setLoading(false);
            }
        }, 800); // Simulate network delay for UX
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            width: '100vw',
            backgroundColor: 'var(--bg-color)',
            backgroundImage: 'radial-gradient(circle at center, rgba(187, 134, 252, 0.05) 0%, transparent 70%)',
            position: 'relative',
            overflow: 'hidden'
        }}>
            {/* Animated Background Elements */}
            <div style={{
                position: 'absolute', top: '-10%', left: '-10%', width: '400px', height: '400px',
                background: 'radial-gradient(circle, var(--primary-color) 0%, transparent 70%)',
                opacity: 0.1, filter: 'blur(40px)', animation: 'float 10s infinite alternate'
            }} />
             <div style={{
                position: 'absolute', bottom: '-10%', right: '-10%', width: '300px', height: '300px',
                background: 'radial-gradient(circle, var(--secondary-color) 0%, transparent 70%)',
                opacity: 0.1, filter: 'blur(40px)', animation: 'float 8s infinite alternate-reverse'
            }} />

            <style>
                {`
                    @keyframes float {
                        0% { transform: translateY(0px) scale(1); }
                        100% { transform: translateY(30px) scale(1.1); }
                    }
                    @keyframes fadeIn {
                        from { opacity: 0; transform: translateY(20px); }
                        to { opacity: 1; transform: translateY(0); }
                    }
                    .login-input:focus {
                        outline: none;
                        border-color: var(--primary-color);
                        box-shadow: 0 0 0 2px rgba(187, 134, 252, 0.2);
                    }
                    .login-btn {
                        transition: all 0.3s ease;
                    }
                    .login-btn:hover:not(:disabled) {
                        transform: translateY(-2px);
                        box-shadow: 0 8px 16px rgba(187, 134, 252, 0.4);
                    }
                    .login-btn:active:not(:disabled) {
                        transform: translateY(0);
                    }
                `}
            </style>

            <div style={{
                backgroundColor: 'var(--surface-color)',
                padding: '48px',
                borderRadius: '24px',
                boxShadow: '0 24px 48px rgba(0, 0, 0, 0.2)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                width: '100%',
                maxWidth: '420px',
                backdropFilter: 'blur(20px)',
                textAlign: 'center',
                animation: 'fadeIn 0.6s ease-out',
                zIndex: 1
            }}>
                <div style={{ marginBottom: '32px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div style={{ 
                        width: '80px', height: '80px', borderRadius: '20px', 
                        backgroundColor: 'rgba(187, 134, 252, 0.1)', 
                        display: 'flex', justifyContent: 'center', alignItems: 'center',
                        marginBottom: '16px'
                    }}>
                        <ChalkboardTeacher size={48} color="var(--primary-color)" weight="duotone" />
                    </div>
                    <h1 style={{ margin: '0 0 8px 0', fontSize: '1.8rem', color: 'var(--text-color)' }}>Bienvenido</h1>
                    <p style={{ margin: 0, color: 'var(--text-secondary)' }}>Ingresa tus credenciales para continuar</p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div style={{ position: 'relative' }}>
                        <User size={20} color="var(--text-secondary)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                            type="text"
                            placeholder="Usuario"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="login-input"
                            style={{
                                width: '100%', padding: '14px 14px 14px 48px',
                                backgroundColor: 'rgba(0,0,0,0.2)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '12px', color: 'var(--text-color)',
                                fontSize: '1rem', boxSizing: 'border-box',
                                transition: 'all 0.3s'
                            }}
                            required
                        />
                    </div>

                    <div style={{ position: 'relative' }}>
                        <LockKey size={20} color="var(--text-secondary)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)' }} />
                        <input
                            type="password"
                            placeholder="Contraseña"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="login-input"
                            style={{
                                width: '100%', padding: '14px 14px 14px 48px',
                                backgroundColor: 'rgba(0,0,0,0.2)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '12px', color: 'var(--text-color)',
                                fontSize: '1rem', boxSizing: 'border-box',
                                transition: 'all 0.3s'
                            }}
                            required
                        />
                    </div>

                    {error && (
                        <div style={{ 
                            color: 'var(--error-color)', fontSize: '0.9rem', 
                            padding: '10px', backgroundColor: 'rgba(244, 67, 54, 0.1)', 
                            borderRadius: '8px', border: '1px solid rgba(244, 67, 54, 0.2)' 
                        }}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="login-btn"
                        style={{
                            marginTop: '8px', padding: '16px',
                            backgroundColor: 'var(--primary-color)', color: '#fff',
                            border: 'none', borderRadius: '12px',
                            fontSize: '1rem', fontWeight: 'bold',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px',
                            opacity: loading ? 0.7 : 1
                        }}
                    >
                        {loading ? 'Iniciando sesión...' : (
                            <>
                                Ingresar <SignIn size={20} weight="bold" />
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
