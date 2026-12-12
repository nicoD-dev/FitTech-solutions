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
    <div className='relative w-full overflow-x-hidden overflow-y-auto flex flex-col'>
      {/* md se usa para cambiar/mostrar algo solo en pantallas grandes (PC) */}
      <img src={logo.uri} alt="Fit-tech logo" className={"absolute top-4 z-10 h-10 w-auto " + 
      "md:mt-4 md:h-12 md:-translate-x-1/2 md:left-1/2 " +
      // Si el usuario tiene rol de director el logo deja espacio para el boton
      (perfil.rol === 'director' ? "left-5" : "-translate-x-1/2 left-1/2" ) }/>

      {/* Pantalla Kanban */}
      {/* Ejecuta movimiento de pantalla por 0.5 segundos */}
      <div className={"transition-transform duration-500 " + (verCuentas ? "-translate-x-full" : "translate-x-0")}>
        <div className="flex flex-col items-center min-h-screen w-full justify-items-center bg-slate-600 pb-6 pl-1 pr-3">
      
        
      <text className='text-white font-bold mb-2 text-[18px] mt-20 md:mt-28'>
        {session.user.email} · {perfil.rol}{' '}
        {/* Le dice al backend que se cierra la sesion de este usuario */}
        <button className='bg-purple-500 font-semibold text-black px-2 rounded-md shadow-xl' onClick={() => supabase.auth.signOut()}>Salir</button>
      </text>
      {/* Se dibuja el tablero */}
      {/* Ocupa el maximo ancho de pantalla solo en telefono, evitando que se corten las tarjetas */}
      <div className='w-full md:w-auto'><Kanban rol={perfil.rol} idAtletaPropio={perfil.id_atleta}/></div>

    {/* Se cierran los div del kanban */}
      </div>
    </div>

    {/* Pantalla Manejo de cuentas */}
      {/* Solo el director recibe el panel de cuentas */}
      {perfil.rol === 'director' && 
      <div
        // Se centra el contenido, y se cubre toda la ventana
        className={"flex flex-col justify-center items-center absolute w-full min-h-screen bg-slate-600 p-4 md:pt-16 transition-transform duration-500 " + (verCuentas ? "translate-x-0" : "translate-x-full")} >
        <CrearCuenta />
      </div>}
      {/* Boton de cambio de pantalla */}
      {perfil.rol === 'director' && (
        <button
          type='button'
          // Invierte el valor de setVercuentas. !false = true y viceversa
          onClick={() => setVerCuentas((i) => !i)}
          className={
            // En telefonos el boton esta fijo junto al logo (+ variables que usa siempre)
            "fixed top-2 right-2 px-3 rounded-lg hover:bg-slate-900 text-white cursor-pointer z-50 " +

            // En PC fija el boton a un punto de la pantalla. Cambia de lado segun verCuentas
            // Se posiciona izquierda o derecha con ternary operator
            "md:top-1/2 md:-translate-y-1/2 bg-slate-800 py-4 md:rounded-none hover:bg-slate-900 md:[writing-mode:vertical-rl] " +
            (verCuentas ? "md:left-0 md:right-auto md:rounded-r-lg" : "md:right-0 md:rounded-l-lg")
          }

          >
            {/* Si verCuentas es true, el boton dice "Kanban", si no, "Cuentas"*/}
          {verCuentas ? 'Kanban' : 'Cuentas'}
        </button>
      )}
    </div>
  );
}