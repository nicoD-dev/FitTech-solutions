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

// Creates a predefined class that can be used by multiple input elements
// py adds padding on Y axis
const inputCls = "w-full border border-slate-400 rounded px-3 focus:outline-none py-1.5 focus:ring-4 ";

return (
    // Migrating from inline styles to Tailwind CSS
    <div className="w-full min-h-screen bg-slate-700 flex flex-col items-center justify-center p-4">
        <h1 className="text-5xl color-emerald-400">FitTech</h1>
        <form onSubmit={entrar} className="flex flex-col gap-4 w-full max-w-sm bg-blue-400 rounded shadow-lg p-2">
        <input className={inputCls}
        type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <input className={inputCls}
        type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required/>
        <button type="submit" 
        className="w-full bg-indigo-600 text-white font-bold rounded py-1 hover:bg-indigo-800 disabled:bg-slate-900 disabled:cursor-not-allowed" 
        disabled={enviando}>
            {enviando ? 'Ingresando' : 'Ingresar'}
        </button>
        {error && <p style={{ color: 'red'}}>{error}</p>}
    </form>
    </div>
)
}