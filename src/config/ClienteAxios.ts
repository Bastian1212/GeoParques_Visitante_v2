import axios from "axios";
import { adaptadorConRespaldo } from '../helpers/respaldo/adaptador.ts';
import { crearEspejo } from '../helpers/respaldo/espejo.ts';
import { supabase } from './supabase.ts';

const clientAxios = axios.create({
    baseURL : `${import.meta.env.VITE_BACKEND_URL}/api`
})

// Apagado por defecto: se activa cuando la tabla `espejo_g02` ya existe y tiene datos.
if (supabase && import.meta.env.VITE_ESPEJO_G02 === '1') {
  clientAxios.defaults.adapter = adaptadorConRespaldo({
    original: axios.getAdapter(axios.defaults.adapter),
    espejo: crearEspejo(supabase),
  });
}

export default clientAxios
