import { useState } from 'react';
import type { FormEvent } from 'react';
import { supabase } from '../supabase';
import type { Rol } from '../useAuth';

// Definicion de useStates usados
export default function CrearCuenta() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [rol, setRol] = useState<Rol>('atleta');
    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [mensaje, setMensaje] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null)
    const [enviando, setEnviando] = useState(false);
    
    // Se define la categoria de peso del atleta
    const [categoria, setCategoria] = useState('');

    // Variable de mail usado para borrar cuenta
    const [emailBorrar, setEmailBorrar] = useState('');
    const [mensajeBorrar, setMensajeBorrar] = useState<string | null>(null);
    const [errorBorrar, setErrorBorrar] = useState<string | null>(null);

    //Variables para cambiar contraseña
    const [emailPwCambiar, setemailPwCambiar] = useState('');
    const [passwordCambiar, setPasswordCambiar] = useState('');
    const [mensajePw, setMensajePw] = useState<string | null>(null);
    const [errorPw, setErrorPw] = useState<string | null>(null);

    const eliminarCuenta = async () => {
        if (!window.confirm(`¿Eliminar la cuenta ${emailBorrar}? Si es atleta, se borran también sus datos y tarjetas.`)) return;
        setMensajeBorrar(null);
        setErrorBorrar(null);
        /// Llama a la Edge Function "eliminar-cuenta"
        const { data, error: error } = await supabase.functions.invoke('eliminar-cuenta', {body: {email: emailBorrar}});
        if (error) {
            let texto = error.message;
            try {
                texto = (await error.context.json()).error ?? texto;
            } catch {}
        setErrorBorrar(texto);
        return;
    }
        setMensaje(`Cuenta ${emailBorrar} eliminada`);
        setEmailBorrar('');
    };

    const cambiarContraseña = async (e: FormEvent) => {
        e.preventDefault();
        setMensajePw(null);
        setErrorPw(null);

        const { data, error: errorFn } = await supabase.functions.invoke('cambiar-password', {
            body: { email: emailPwCambiar, password: passwordCambiar },
        });

        if (errorFn) {
            let texto = errorFn.message;
            try {
                texto = (await errorFn.context.json()).error ?? texto;
            } catch {}
            setErrorPw(texto);
            return;
        }
        setMensajePw(`Contraseña de ${emailPwCambiar} cambiada`);
        setemailPwCambiar('');
        setPasswordCambiar('');
    }

    // Se ejecuta al enviar el formulario (boton de crear cuenta)
    const crear = async (e: FormEvent) =>
    {
        // Previene la funcion default del formulario de recargar pagina
        e.preventDefault();
        // Se borra el estado anterior, antes de otro intento
        setEnviando(true);
        setMensaje(null);
        setError(null);


        {/* Llama a la edge function */}
        const {error: errorFn} = await supabase.functions.invoke('crear-usuario', 
            {
                body: {
                    email, password, rol,
                    // Si el rol es atleta se envian sus datos para crearlo. Si no, null.
                    atleta_nuevo: rol === 'atleta' ? { nombre, apellido, categoria_peso: Number(categoria) } : null,
                },
            });

        if(errorFn) {
            {/* Si la funcion da error, el mensaje viene en la respuesta 
                Por defecto se usa el mensaje generico de supabase */}
            let texto = errorFn.message;
            try {
                // Si la funcion responde con mensahe propio
                texto = (await errorFn.context.json()).error ?? texto;
            } catch {

            }
            setError(texto);
        } else {
            // Operacion exitosa. Se vacia el formulario para repetir el proceso
            setMensaje(`Cuenta creada para ${email}`);
            setEmail('');
            setPassword('');
            setNombre('');
            setApellido('');
            setCategoria('');
        }
        // Se reabilita el boton, salga bien o mal la operacion
        setEnviando(false);
    };
    return (
        <>
        
    <form onSubmit={crear} className='flex flex-col gap-2 w-[260px] -mt-20'>
        <text className='text-center text-white font-bold text-xl'>Crear cuenta</text>
        {/* "required" y "minLength" hacen que el navegador valide antes de enviar */}
        <input className='p-0.5 px-1' type='email' placeholder='email' value={email} onChange={(e) => setEmail(e.target.value)} required/>
        <input className='p-0.5 px-1' type="password" placeholder="Contraseña (mín. 6)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />

        {/* "as Rol" le indica a TypeScript que el valor del desplegable es uno de los tres roles */}
        <select className='p-0.5 px-1' value={rol} onChange={(e) => setRol(e.target.value as Rol)}>
            <option value='atleta'>Atleta</option>
            <option value='entrenador'>Entrenador</option>
            <option value='director'>Director</option>
        </select>

        {/* Solo las cuentas de atleta se vinculan a un registro de la tabla atletas */}
        {rol === 'atleta' && (
            <>
            {/* Se piden datos de atleta nuevo */}
            <>
            <input className='p-0.5 px-1' placeholder='Nombre' value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            <input className='p-0.5 px-1' placeholder='Apellido' value={apellido} onChange={(e) => setApellido(e.target.value)} required />  
            <input className='p-0.5 px-1' type='number' placeholder='Categoría de peso (kg)' value={categoria} onChange={(e) => setCategoria(e.target.value)} min={30} max={200} required />
            </>
        </>
    )}
    
    <button className="bg-blue-400 p-1 rounded-md border-[3px] border-black font-bold mb-2" type="submit" disabled={enviando}>
        {/* Mientras "enviando" es true el boton queda desactivado y cambia su texto */}
        {enviando ? ' Creando...': 'Crear cuenta'}
        </button>
        {mensaje && <p className="text-center text-xl -mt-2 mb-2 font-bold text-green-500 ">{mensaje}</p>}
        {error && <p className="text-center text-xl -mt-2 mb-2 font-bold text-red-500">{error}</p>}
    </form>

    <text className='text-center text-white font-bold text-xl mt-7'>Cambiar contraseña</text>
    <form onSubmit={cambiarContraseña}>
    {/* Boton para cambiar la contraseña de un usuario */}
    <input className='p-0.5 px-1.5 mr-2' type='email' placeholder='email' value={emailPwCambiar} onChange={(e) => setemailPwCambiar(e.target.value)} />
    <input className='p-0.5 px-1.5' type='password' placeholder='Nueva contraseña' value={passwordCambiar} onChange={(e) => setPasswordCambiar(e.target.value)} minLength={6} required/>
    <button type='submit' className='ml-2 bg-blue-400 p-1 rounded-md border-[3px] border-black font-bold mb-2'>
        Cambiar contraseña
    </button>
    {mensajePw && <p className="text-center text-xl -mt-2 mb-2 font-bold text-green-500 ">{mensajePw}</p>}
    {errorPw && <p className="text-center text-xl -mt-2 mb-2 font-bold text-red-500">{errorPw}</p>}
    </form>

    <text className='text-center text-white font-bold text-xl mt-7'>Eliminar cuenta</text>
    {/* Eliminar cuenta por email. La base rechaza a quien no sea director */}
    <div className='flex gap-2 p-0.5 px-1'>
        <input className='gap-2 p-0.5 px-1.5' type='email' placeholder='email a eliminar' value={emailBorrar} onChange={(e) => setEmailBorrar(e.target.value)} />
        <button className="font-bold bg-blue-400 p-1 rounded-md border-[3px] border-black" onClick={eliminarCuenta} disabled={!emailBorrar}>Eliminar cuenta</button>
        
    </div>
    {mensajeBorrar && <p className="m- text-center text-xl font-bold text-green-500 ">{mensajeBorrar}</p>}
    {errorBorrar && <p className="text-center text-xl font-bold text-red-500">{errorBorrar}</p>}
    </>
    );    
}