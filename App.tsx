// Se importa el componente desde kanban.tsx
import Kanban from './components/kanban';
import Login from './components/Login';
import { useAuth } from './useAuth';
import { supabase } from './supabase';
import CrearCuenta from './components/CrearCuenta';
import "./global.css";
import { useState } from 'react';





export default function App() {
  const { session, perfil, cargando } = useAuth();
  // useState define si se muestra el manejo de cuentas o el kanban
  const [verCuentas, setVerCuentas] = useState(false);
  if (cargando) return <p>Cargando...</p>;
  if (!session) return <Login/>


  {/* Si no se detecta un perfil al recibir los datos */}
  if (!perfil) {
    return (
      <div className='p-4'>
        <p>Tu usuario no tiene un perfil asignado. Pedile al director que lo cree.</p>
        <button onClick={() => supabase.auth.signOut()}>Salir</button>
      </div>
    );
  }

  // Loads logo SVG asset
  const logo = require('./assets/Fit-tech.svg');

  return (
    // Contenedor para ejecutar el movimiento entre 2 pantallas
    <div className='relative w-full overflow-hidden flex flex-col'>

      {/* Pantalla Kanban */}
      {/* Ejecuta movimiento de pantalla por 0.5 segundos */}
      <div className={"transition-transform duration-500 " + (verCuentas ? "-translate-x-full" : "translate-x-0")}>
        <div className="flex flex-col items-center justify-center min-h-screen w-full justify-items-center bg-slate-600">
      
        <img src={logo.uri} alt="Fit-tech logo"
        className="mx-auto h-12 w-auto mb-1"
        />
      <text className='text-white font-bold mb-2 text-[18px]'>
        {session.user.email} · {perfil.rol}{' '}
        {/* Le dice al backend que se cierra la sesion de este usuario */}
        <button className='bg-purple-500 font-semibold text-black px-2 rounded-md border-[3px] border-black shadow-xl' onClick={() => supabase.auth.signOut()}>Salir</button>
      </text>
      {/* Se dibuja el tablero */}
      <div><Kanban rol={perfil.rol} idAtletaPropio={perfil.id_atleta}/></div>

    {/* Se cierran los div del kanban */}
      </div>
    </div>

    {/* Pantalla Manejo de cuentas */}
      {/* Solo el director recibe el panel de cuentas */}
      {perfil.rol === 'director' && 
      <div
        // Se centra el contenido, y se cubre toda la ventana
        className={"flex flex-col justify-center items-center absolute top-0 left-0 w-full min-h-screen bg-slate-600 p-4 transition-transform duration-500 " + (verCuentas ? "translate-x-0" : "translate-x-full")} >
        <CrearCuenta />
      </div>}
      {/* Boton lateral de cambio de pantalla */}
      {perfil.rol === 'director' && (
        <button
          type='button'
          // Invierte el valor de setVercuentas. !false = true y viceversa
          onClick={() => setVerCuentas((i) => !i)}
          className={
            // Fija el boton a un punto de la pantalla. Cambia de lado segun verCuentas
            // Se posiciona izquierda o derecha con ternary operator
            "fixed top-1/2 -translate-y-1/2 z-50 bg-slate-800 text-white px-2 py-4 cursor-pointer hover:bg-slate-900 [writing-mode:vertical-rl] " +
            (verCuentas ? "left-0 rounded-r-lg" : "right-0 rounded-l-lg")
          }
          >
            {/* Si verCuentas es true, el boton dice "Kanban", si no, "Cuentas"*/}
          {verCuentas ? 'Kanban' : 'Cuentas'}
        </button>
      )}
    </div>
  );
}