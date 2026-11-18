# Plan GasRuta

App móvil (Expo SDK 54, Expo Go, expo-router, expo-sqlite, AsyncStorage) para que
un distribuidor de gas y su asistente registren clientes, precios, ventas y
préstamos de cilindros sin necesidad de internet.

## Requisitos del MVP

**Funcionales**
- RF-01 Gestión de usuarios (titular + asistente, máximo 2, contraseña con hash)
- RF-02 Gestión de clientes (nombre único, dirección/vereda, tipo)
- RF-03 Gestión de precios (por peso de cilindro y tipo de cliente)
- RF-04 Registro de ventas (cliente, peso, precio, total automático)
- RF-05 Registro de descuentos (mayor que 0 y menor que el precio)
- RF-06 Control de préstamos de cilindros (registrar, listar activos, cerrar)
- RF-07 Resumen diario (ventas, cilindros por peso, préstamos activos)
- RF-08 Operación offline

**No funcionales**
- RNF-01 Disponibilidad offline
- RNF-02 Usabilidad (máximo 3 pasos para una venta)
- RNF-03 Compatibilidad Android
- RNF-04 Persistencia de datos (SQLite en el celular, nunca en memoria)

## Estado

### 2026-11-12 — Revisión de requisitos + aseguramiento de RNF-04

- Se revisó todo `app/` y `database/` contra RF-01 a RF-08 y RNF-01 a RNF-04.
  Todos los requisitos ya estaban implementados; no hizo falta construir
  ninguna pantalla ni tabla nueva.
- Se corrigió RNF-04 (persistencia) en los puntos que no quedaban del todo
  cubiertos:
  - `app/precios.tsx` y `app/usuarios.tsx` recargaban sus listas solo con
    `useEffect` al montar la pantalla; se cambiaron a `useFocusEffect` para
    que siempre lean de SQLite al volver a la pantalla.
  - `app/prestamos/index.tsx` cerraba un préstamo sin `try/catch`: si
    `cerrarPrestamo` fallaba, el error quedaba sin manejar. Se agregó
    `try/catch` con `Alert` (función `avisar`).
  - Se agregó `avisar(...)` (Alert) en los `catch` de escritura que solo
    mostraban texto en pantalla: creación de titular (`app/index.tsx`),
    creación de asistente (`app/usuarios.tsx`), guardar/editar/eliminar
    cliente (`components/formulario-cliente.tsx`,
    `app/clientes/[cliente_id].tsx`), guardar precios (`app/precios.tsx`),
    confirmar venta (`app/ventas/nueva.tsx`) y registrar préstamo
    (`app/prestamos/nuevo.tsx`).
  - Se agregó un comentario corto marcando "RNF-04" en cada archivo de
    `database/` y en `app/_layout.tsx`, señalando dónde se cumple la
    persistencia (archivo `gasruta.db`, migraciones con `PRAGMA user_version`
    sin `DROP TABLE`, escrituras con `await` antes de navegar).
- `npx tsc --noEmit` y `npx expo lint` quedaron sin errores después de los
  cambios.
- Pendiente: no se tiene el documento de historias de usuario para
  contrastarlo línea por línea contra las pantallas; si existe, compartirlo
  para revisar esa correspondencia en detalle.
