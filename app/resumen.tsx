import FondoDegradado from "@/components/fondo-degradado";
import Tarjeta from "@/components/tarjeta";
import { colores } from "@/constants/colores";
import { listarPrestamosActivos, type PrestamoActivo } from "@/database/prestamos";
import { cilindrosPorPeso, totalesDelDia } from "@/database/ventas";
import { useSesion } from "@/hooks/use-sesion";
import { diasDesde, formatoFecha, formatoPesos, inicioDelDia } from "@/utils/formato";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

const UN_DIA_EN_MS = 24 * 60 * 60 * 1000;

type Totales = { total: number; cantidad: number; totalDescuentos: number };
type CilindroPeso = { descripcion: string; cantidad: number };

// Resumen del dia: cuanto se vendio, cuantos cilindros de cada peso y
// cuantos prestamos siguen pendientes (HU-14). Se puede ver el resumen de
// hoy o navegar a dias anteriores (nunca a dias futuros).
const Resumen = () => {
  const db = useSQLiteContext();
  useSesion();

  const [fechaSeleccionada, setFechaSeleccionada] = useState(Date.now());
  const [cargando, setCargando] = useState(true);
  const [totales, setTotales] = useState<Totales>({
    total: 0,
    cantidad: 0,
    totalDescuentos: 0,
  });
  const [cilindros, setCilindros] = useState<CilindroPeso[]>([]);
  const [prestamos, setPrestamos] = useState<PrestamoActivo[]>([]);

  const esHoy = inicioDelDia(fechaSeleccionada) === inicioDelDia(Date.now());
  const puedeAvanzarDia = inicioDelDia(fechaSeleccionada) < inicioDelDia(Date.now());

  const cargarResumen = useCallback(async () => {
    // Los prestamos pendientes no son de un dia en particular (son los que
    // siguen sin devolverse hasta hoy), por eso no dependen de la fecha
    // elegida; las ventas y los cilindros si se recalculan por ese dia.
    const [totalesDia, cilindrosDia, prestamosActivos] = await Promise.all([
      totalesDelDia(db, fechaSeleccionada),
      cilindrosPorPeso(db, fechaSeleccionada),
      listarPrestamosActivos(db),
    ]);

    setTotales(totalesDia);
    setCilindros(cilindrosDia);
    setPrestamos(prestamosActivos);
    setCargando(false);
  }, [db, fechaSeleccionada]);

  // Se recarga cada vez que cambia el dia elegido.
  useEffect(() => {
    cargarResumen();
  }, [cargarResumen]);

  // Y tambien cada vez que se vuelve a esta pantalla.
  useFocusEffect(
    useCallback(() => {
      cargarResumen();
    }, [cargarResumen])
  );

  const irDiaAnterior = () => setFechaSeleccionada((fecha) => fecha - UN_DIA_EN_MS);
  const irDiaSiguiente = () => {
    if (puedeAvanzarDia) {
      setFechaSeleccionada((fecha) => fecha + UN_DIA_EN_MS);
    }
  };
  const irAHoy = () => setFechaSeleccionada(Date.now());

  if (cargando) {
    return (
      <View style={style.contenedorCentrado}>
        <Text style={style.textoSuave}>Cargando resumen...</Text>
      </View>
    );
  }

  const hayVentas = totales.cantidad > 0;
  const maximoCantidad = Math.max(1, ...cilindros.map((c) => c.cantidad));

  return (
    <ScrollView style={style.contenedor} contentContainerStyle={style.contenido}>
      <View style={style.selectorFecha}>
        <Pressable style={style.botonFecha} onPress={irDiaAnterior}>
          <Text style={style.botonFechaTexto}>‹ Día anterior</Text>
        </Pressable>
        <Pressable onPress={irAHoy} disabled={esHoy}>
          <Text style={style.fechaTexto}>{esHoy ? "Hoy" : formatoFecha(fechaSeleccionada)}</Text>
        </Pressable>
        <Pressable
          style={[style.botonFecha, !puedeAvanzarDia && style.botonFechaDeshabilitado]}
          onPress={irDiaSiguiente}
          disabled={!puedeAvanzarDia}
        >
          <Text style={style.botonFechaTexto}>Día siguiente ›</Text>
        </Pressable>
      </View>

      <View style={style.tarjetaDegradado}>
        <FondoDegradado>
          <View style={style.contenidoDegradado}>
            <Text style={style.fecha}>{formatoFecha(fechaSeleccionada)}</Text>
            {hayVentas ? (
              <>
                <Text style={style.totalGrande}>{formatoPesos(totales.total)}</Text>
                <Text style={style.subtexto}>
                  {totales.cantidad} venta{totales.cantidad === 1 ? "" : "s"} ·{" "}
                  {formatoPesos(totales.totalDescuentos)} en descuentos
                </Text>
              </>
            ) : (
              <Text style={style.avisoVacio}>
                {esHoy ? "Aún no hay ventas hoy" : "No hubo ventas este día"}
              </Text>
            )}
          </View>
        </FondoDegradado>
      </View>

      <Tarjeta estilo={style.tarjetaBarras}>
        <Text style={style.tituloSeccion}>Cilindros vendidos por peso</Text>
        <View style={style.bloqueBarras}>
          {cilindros.map((cilindro) => (
            <View key={cilindro.descripcion} style={style.filaBarra}>
              <Text style={style.etiquetaBarra}>{cilindro.descripcion}</Text>
              <View style={style.pistaBarra}>
                <View
                  style={[
                    style.barra,
                    { width: `${(cilindro.cantidad / maximoCantidad) * 100}%` },
                  ]}
                />
              </View>
              <Text style={style.cantidadBarra}>{cilindro.cantidad}</Text>
            </View>
          ))}
        </View>
      </Tarjeta>

      <Tarjeta>
        <Text style={style.tituloSeccion}>Préstamos pendientes</Text>
        {prestamos.length === 0 ? (
          <Text style={style.vacio}>No hay préstamos pendientes.</Text>
        ) : (
          <View style={style.bloquePrestamos}>
            {prestamos.map((prestamo) => (
              <Text key={prestamo.id_prestamo} style={style.filaPrestamo}>
                {prestamo.nombre_cliente} · {prestamo.descripcion_peso} · hace{" "}
                {diasDesde(prestamo.fecha_prestamo)} día
                {diasDesde(prestamo.fecha_prestamo) === 1 ? "" : "s"}
              </Text>
            ))}
          </View>
        )}
      </Tarjeta>
    </ScrollView>
  );
};

const style = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: colores.fondo,
  },
  contenido: {
    padding: 20,
    gap: 16,
  },
  contenedorCentrado: {
    flex: 1,
    backgroundColor: colores.fondo,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  selectorFecha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colores.vidrio,
    borderWidth: 1,
    borderColor: colores.vidrioBorde,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  botonFecha: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  botonFechaDeshabilitado: {
    opacity: 0.35,
  },
  botonFechaTexto: {
    fontSize: 14,
    fontWeight: "700",
    color: colores.acento,
  },
  fechaTexto: {
    fontSize: 16,
    fontWeight: "bold",
    color: colores.texto,
  },
  tarjetaDegradado: {
    height: 180,
    borderRadius: 22,
    overflow: "hidden",
  },
  contenidoDegradado: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    padding: 16,
  },
  fecha: {
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
  },
  totalGrande: {
    fontSize: 34,
    fontWeight: "bold",
    color: colores.blanco,
  },
  subtexto: {
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
  },
  avisoVacio: {
    fontSize: 20,
    fontWeight: "600",
    color: colores.blanco,
  },
  tarjetaBarras: {
    gap: 12,
  },
  tituloSeccion: {
    fontSize: 18,
    fontWeight: "bold",
    color: colores.texto,
    marginBottom: 6,
  },
  bloqueBarras: {
    gap: 10,
  },
  filaBarra: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  etiquetaBarra: {
    width: 58,
    fontSize: 14,
    color: colores.texto,
  },
  pistaBarra: {
    flex: 1,
    height: 16,
    borderRadius: 8,
    backgroundColor: colores.primarioClaro,
    overflow: "hidden",
  },
  barra: {
    height: "100%",
    backgroundColor: colores.acento,
    borderRadius: 8,
  },
  cantidadBarra: {
    width: 28,
    fontSize: 14,
    fontWeight: "bold",
    color: colores.texto,
    textAlign: "right",
  },
  bloquePrestamos: {
    gap: 6,
  },
  filaPrestamo: {
    fontSize: 15,
    color: colores.texto,
  },
  vacio: {
    fontSize: 15,
    color: colores.textoSuave,
  },
  textoSuave: {
    fontSize: 18,
    color: colores.textoSuave,
  },
});

export default Resumen;
