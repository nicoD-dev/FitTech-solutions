import { useState } from "react";
import type { FormEvent } from 'react';
import { supabase } from "../supabase";


export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);


const entrar = async (e: FormEvent) => {
    {/* Se evita que el formulario recargue la pagina */}
    e.preventDefault();
    setEnviando(true);
    setError(null);

    const {error} = await supabase.auth.signInWithPassword({ email, password });

    {/* Si no hay errores useAuth detecta la sesion */}
    if (error) setError('Email o contraseña incorrectos');
    setEnviando(false);
};

// Loads logo SVG asset
const logo = require('../assets/Fit-tech.svg');

return (
    // Migrating from inline styles to Tailwind CSS
    <div className="w-full min-h-screen bg-slate-600 flex flex-col items-center justify-center p-4">
        {/* Extracts uri from logo, otherwise it fails to load */}
        <img src={logo.uri} alt="Fit-tech logo"
        className="mx-auto h-16 w-auto mb-5"
        />
        <form onSubmit={entrar} className="flex flex-col gap-4 w-full max-w-sm bg-blue-400 rounded shadow-lg p-2">
        <input className="login-input"
        type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <input className="login-input"
        type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required/>
        <button type="submit" 
        className="w-full bg-indigo-600 text-white font-bold rounded py-1 hover:bg-indigo-800 disabled:bg-slate-900 disabled:cursor-not-allowed" 
        disabled={enviando}>
            {enviando ? 'Ingresando' : 'Ingresar'}
        </button>
        {error && <p className="color-red-500 font-bold text-lg">{error}</p>}
    </form>
    </div>
)
}