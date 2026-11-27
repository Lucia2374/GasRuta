import type { Rol } from "@/database/db";
import AsyncStorage from "@react-native-async-storage/async-storage";

const CLAVE_SESION = "gasruta_sesion";

// Datos minimos que se guardan de la cuenta que inicio sesion
export type SesionGuardada = {
  id_usuario: number;
  nombre: string;
  nombre_usuario: string;
  rol: Rol;
};

// Guarda la sesion en el celular
export const guardarSesion = async (sesion: SesionGuardada): Promise<void> => {
  await AsyncStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
};

// Lee la sesion guardada
export const leerSesion = async (): Promise<SesionGuardada | null> => {
  const texto = await AsyncStorage.getItem(CLAVE_SESION);
  if (!texto) {
    return null;
  }
  return JSON.parse(texto) as SesionGuardada;
};

// Borra la sesion guardada
export const cerrarSesion = async (): Promise<void> => {
  await AsyncStorage.removeItem(CLAVE_SESION);
};
