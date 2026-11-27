import type { Rol, Usuario } from "@/database/db";
import { calcularHash } from "@/utils/seguridad";
import type { SQLiteDatabase } from "expo-sqlite";
export type { Usuario };
const MAXIMO_USUARIOS = 2;

// Cuenta cuantas cuentas existen hasta el momento.
export const contarUsuarios = async (db: SQLiteDatabase): Promise<number> => {
  const fila = await db.getFirstAsync<{ total: number }>(
    "SELECT COUNT(*) as total FROM usuario"
  );
  return fila?.total ?? 0;
};

// Lista las cuentas registradas
export const listarUsuarios = async (db: SQLiteDatabase): Promise<Usuario[]> =>
  await db.getAllAsync<Usuario>("SELECT * FROM usuario ORDER BY id_usuario");

export type DatosNuevoUsuario = {
  nombre: string;
  nombreUsuario: string;
  contrasena: string;
};

// Crea una cuenta nueva
export const crearUsuario = async (
  db: SQLiteDatabase,
  datos: DatosNuevoUsuario
): Promise<Usuario> => {
  const nombre = datos.nombre.trim();
  const nombreUsuario = datos.nombreUsuario.trim();
  const contrasena = datos.contrasena;

  if (nombre.length === 0 || nombreUsuario.length === 0) {
    throw new Error("El nombre y el usuario son obligatorios.");
  }
  if (contrasena.length < 3) {
    throw new Error("La contraseña debe tener al menos 3 caracteres.");
  }

  const totalActual = await contarUsuarios(db);
  if (totalActual >= MAXIMO_USUARIOS) {
    throw new Error("Ya existen las 2 cuentas permitidas (titular y asistente).");
  }

  const existente = await db.getFirstAsync<{ id_usuario: number }>(
    "SELECT id_usuario FROM usuario WHERE LOWER(nombre_usuario) = LOWER(?)",
    [nombreUsuario]
  );
  if (existente) {
    throw new Error("Ese nombre de usuario ya existe.");
  }

  const rol: Rol = totalActual === 0 ? "TITULAR" : "ASISTENTE";
  const hash = await calcularHash(nombreUsuario, contrasena);
  const fechaCreacion = Date.now();

  const resultado = await db.runAsync(
    `INSERT INTO usuario (nombre, nombre_usuario, contrasena_hash, rol, fecha_creacion)
     VALUES (?, ?, ?, ?, ?)`,
    [nombre, nombreUsuario, hash, rol, fechaCreacion]
  );

  return {
    id_usuario: resultado.lastInsertRowId,
    nombre,
    nombre_usuario: nombreUsuario,
    contrasena_hash: hash,
    rol,
    fecha_creacion: fechaCreacion,
  };
};


export const validarCredenciales = async (
  db: SQLiteDatabase,
  nombreUsuario: string,
  contrasena: string
): Promise<Usuario | null> => {
  const usuario = await db.getFirstAsync<Usuario>(
    "SELECT * FROM usuario WHERE LOWER(nombre_usuario) = LOWER(?)",
    [nombreUsuario.trim()]
  );
  if (!usuario) {
    return null;
  }

  const hash = await calcularHash(usuario.nombre_usuario, contrasena);
  if (hash !== usuario.contrasena_hash) {
    return null;
  }

  return usuario;
};
