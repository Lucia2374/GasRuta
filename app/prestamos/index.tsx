import Boton from "@/components/boton";
import Chip from "@/components/chip";
import Tarjeta from "@/components/tarjeta";
import { colores } from "@/constants/colores";
import {
  cerrarPrestamo,
  listarPrestamosActivos,
  listarPrestamosPorFecha,
  type EstadoPrestamo,
  type PrestamoActivo,
} from "@/database/prestamos";
import { useSesion } from "@/hooks/use-sesion";
import { avisar, confirmar } from "@/utils/alerta";
import { diasDesde, formatoFecha, inicioDelDia } from "@/utils/formato";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { useCallback, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const DIAS_PARA_AVISO = 7;
const UN_DIA_EN_MS = 24 * 60 * 60 * 1000;

type Vista = "hoy" | "otra" | "todos";

// Fila de prestamo que se muestra en la lista: siempre trae el estado,
// aunque "Todos los activos" solo traiga activos (estado fijo).
type PrestamoFila = PrestamoActivo & { estado: EstadoPrestamo };

// Lista de cilindros prestados (HU-12 y HU-13), con filtro por fecha y
// buscador por cliente o vereda.
const ListaPrestamos = () => {
  const db = useSQLiteContext();
  useSesion();

  const [vista, setVista] = useState<Vista>("hoy");
  const [fechaSeleccionada, setFechaSeleccionada] = useState(Date.now());
  const [busqueda, setBusqueda] = useState("");
  const [prestamos, setPrestamos] = useState<PrestamoFila[]>([]);

  const puedeAvanzarDia = inicioDelDia(fechaSeleccionada) < inicioDelDia(Date.now());

  const cargarPrestamos = useCallback(async () => {
    if (vista === "todos") {
      const lista = await listarPrestamosActivos(db);
      setPrestamos(lista.map((prestamo) => ({ ...prestamo, estado: "ACTIVO" as const })));
      return;
    }

    const fecha = vista === "hoy" ? Date.now() : fechaSeleccionada;
    const lista = await listarPrestamosPorFecha(db, fecha);
    setPrestamos(lista);
  }, [db, vista, fechaSeleccionada]);

  // Se recarga cada vez que cambia la vista elegida o la fecha.
  useEffect(() => {
    cargarPrestamos();
  }, [cargarPrestamos]);

  // Y tambien cada vez que se vuelve a esta pantalla (por ejemplo, al
  // volver de registrar un prestamo nuevo).
  useFocusEffect(
    useCallback(() => {
      cargarPrestamos();
    }, [cargarPrestamos])
  );

  const elegirOtraFecha = () => {
    setFechaSeleccionada(Date.now());
    setVista("otra");
  };

  const irDiaAnterior = () => setFechaSeleccionada((fecha) => fecha - UN_DIA_EN_MS);
  const irDiaSiguiente = () => {
    if (puedeAvanzarDia) {
      setFechaSeleccionada((fecha) => fecha + UN_DIA_EN_MS);
    }
  };

  const manejarCerrar = (idPrestamo: number, nombreCliente: string) => {
    confirmar(
      "Cerrar préstamo",
      `¿Seguro que ${nombreCliente} ya devolvió el cilindro?`,
      "Sí, cerrar préstamo",
      async () => {
        // RNF-04: la escritura en SQLite va en try/catch; si falla se avisa
        // con Alert y el préstamo se queda como estaba (no se pierde nada).
        try {
          await cerrarPrestamo(db, idPrestamo);
          await cargarPrestamos();
        } catch (error) {
          avisar(
            "No se pudo cerrar el préstamo",
            error instanceof Error ? error.message : "Intenta otra vez."
          );
        }
      }
    );
  };

  const textoBusqueda = busqueda.trim().toLowerCase();
  const prestamosFiltrados =
    textoBusqueda.length === 0
      ? prestamos
      : prestamos.filter(
          (prestamo) =>
            prestamo.nombre_cliente.toLowerCase().includes(textoBusqueda) ||
            prestamo.direccion_vereda.toLowerCase().includes(textoBusqueda)
        );

  const textoResumen =
    vista === "todos"
      ? `cilindro${prestamosFiltrados.length === 1 ? "" : "s"} por recuperar`
      : `préstamo${prestamosFiltrados.length === 1 ? "" : "s"} registrado${
          prestamosFiltrados.length === 1 ? "" : "s"
        } ${vista === "hoy" ? "hoy" : "ese día"}`;

  return (
    <View style={style.contenedor}>
      <View style={style.filaChips}>
        <Chip texto="Hoy" seleccionado={vista === "hoy"} onPress={() => setVista("hoy")} />
        <Chip texto="Otra fecha" seleccionado={vista === "otra"} onPress={elegirOtraFecha} />
        <Chip texto="Todos los activos" seleccionado={vista === "todos"} onPress={() => setVista("todos")} />
      </View>

      {vista === "otra" && (
        <View style={style.selectorFecha}>
          <Pressable style={style.botonFecha} onPress={irDiaAnterior}>
            <Text style={style.botonFechaTexto}>‹ Día anterior</Text>
          </Pressable>
          <Text style={style.fechaTexto}>{formatoFecha(fechaSeleccionada)}</Text>
          <Pressable
            style={[style.botonFecha, !puedeAvanzarDia && style.botonFechaDeshabilitado]}
            onPress={irDiaSiguiente}
            disabled={!puedeAvanzarDia}
          >
            <Text style={style.botonFechaTexto}>Día siguiente ›</Text>
          </Pressable>
        </View>
      )}

      <View style={style.buscador}>
        <Ionicons name="search-outline" size={18} color={colores.textoSuave} />
        <TextInput
          style={style.inputBuscador}
          value={busqueda}
          onChangeText={setBusqueda}
          placeholder="Buscar por cliente o vereda"
          placeholderTextColor={colores.textoSuave}
        />
      </View>

      <Tarjeta estilo={style.tarjetaResumen}>
        <Text style={style.tarjetaNumero}>{prestamosFiltrados.length}</Text>
        <Text style={style.tarjetaTexto}>{textoResumen}</Text>
      </Tarjeta>

      <FlatList
        data={prestamosFiltrados}
        keyExtractor={(item) => String(item.id_prestamo)}
        contentContainerStyle={style.lista}
        ListEmptyComponent={
          <Text style={style.vacio}>No hay préstamos que coincidan.</Text>
        }
        renderItem={({ item }) => {
          const dias = diasDesde(item.fecha_prestamo);
          const activo = item.estado === "ACTIVO";
          const atrasado = activo && dias >= DIAS_PARA_AVISO;

          return (
            <View style={style.fila}>
              <View style={style.filaTexto}>
                <Text style={style.nombre}>{item.nombre_cliente}</Text>
                <Text style={style.detalle}>
                  {item.direccion_vereda} · {item.descripcion_peso}
                </Text>
                <Text style={style.detalle}>{formatoFecha(item.fecha_prestamo)}</Text>
                {activo ? (
                  <View
                    style={[
                      style.pildoraDias,
                      atrasado ? style.pildoraAtrasada : style.pildoraNormal,
                    ]}
                  >
                    <Text
                      style={[
                        style.pildoraTexto,
                        atrasado ? style.pildoraTextoAtrasado : style.pildoraTextoNormal,
                      ]}
                    >
                      hace {dias} día{dias === 1 ? "" : "s"}
                    </Text>
                  </View>
                ) : (
                  <View style={style.pildoraDevuelto}>
                    <Text style={style.pildoraTextoDevuelto}>Devuelto</Text>
                  </View>
                )}
              </View>
              {activo && (
                <Boton
                  texto="Cerrar"
                  variante="secundario"
                  onPress={() => manejarCerrar(item.id_prestamo, item.nombre_cliente)}
                />
              )}
            </View>
          );
        }}
      />

      <View style={style.pieFijo}>
        <Boton texto="+ Registrar préstamo" onPress={() => router.push("/prestamos/nuevo")} />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: colores.fondo,
    padding: 20,
    gap: 14,
  },
  filaChips: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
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
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colores.borde,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: colores.superficie,
  },
  inputBuscador: {
    flex: 1,
    fontSize: 16,
    color: colores.texto,
    minHeight: 52,
  },
  tarjetaResumen: {
    alignItems: "center",
  },
  tarjetaNumero: {
    fontSize: 34,
    fontWeight: "bold",
    color: colores.acento,
  },
  tarjetaTexto: {
    fontSize: 15,
    color: colores.textoSuave,
  },
  lista: {
    gap: 10,
    paddingBottom: 10,
  },
  vacio: {
    fontSize: 16,
    color: colores.textoSuave,
    textAlign: "center",
    marginTop: 30,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colores.vidrio,
    borderWidth: 1,
    borderColor: colores.vidrioBorde,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  filaTexto: {
    flex: 1,
    gap: 4,
  },
  nombre: {
    fontSize: 17,
    fontWeight: "bold",
    color: colores.texto,
  },
  detalle: {
    fontSize: 14,
    color: colores.textoSuave,
  },
  pildoraDias: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 2,
  },
  pildoraNormal: {
    backgroundColor: colores.primarioClaro,
  },
  pildoraAtrasada: {
    backgroundColor: colores.acentoSuave,
  },
  pildoraTexto: {
    fontSize: 12,
    fontWeight: "bold",
  },
  pildoraTextoNormal: {
    color: colores.primarioOscuro,
  },
  pildoraTextoAtrasado: {
    color: colores.alerta,
  },
  pildoraDevuelto: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 2,
    backgroundColor: colores.exitoSuave,
  },
  pildoraTextoDevuelto: {
    fontSize: 12,
    fontWeight: "bold",
    color: colores.exito,
  },
  pieFijo: {
    paddingTop: 4,
  },
});

export default ListaPrestamos;
