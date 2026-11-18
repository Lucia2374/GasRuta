import { colores } from "@/constants/colores";
import { listarClientes, type Cliente } from "@/database/clientes";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const MAXIMO_RESULTADOS = 6;

type Props = {
  onSeleccionar: (cliente: Cliente | null) => void;
};

// Buscador de clientes: escribes y se muestran hasta 6 resultados.
// Al tocar uno queda seleccionado; tocando la tarjeta seleccionada se
// puede volver a buscar y cambiar de cliente.
const SelectorCliente = ({ onSeleccionar }: Props) => {
  const db = useSQLiteContext();
  const [texto, setTexto] = useState("");
  const [resultados, setResultados] = useState<Cliente[]>([]);
  const [seleccionado, setSeleccionado] = useState<Cliente | null>(null);

  useEffect(() => {
    if (seleccionado) {
      return;
    }

    const buscar = async () => {
      const lista = await listarClientes(db, { texto, limite: MAXIMO_RESULTADOS });
      setResultados(lista);
    };

    buscar();
  }, [db, texto, seleccionado]);

  const elegir = (cliente: Cliente) => {
    setSeleccionado(cliente);
    onSeleccionar(cliente);
  };

  const cambiarCliente = () => {
    setSeleccionado(null);
    setTexto("");
    onSeleccionar(null);
  };

  if (seleccionado) {
    return (
      <Pressable style={style.tarjetaSeleccionada} onPress={cambiarCliente}>
        <Text style={style.seleccionadoTexto}>✓ Seleccionado</Text>
        <Text style={style.nombreSeleccionado}>{seleccionado.nombre}</Text>
        <Text style={style.veredaSeleccionada}>{seleccionado.direccion_vereda}</Text>
        <Text style={style.ayuda}>Tocar para cambiar de cliente</Text>
      </Pressable>
    );
  }

  return (
    <View style={style.contenedor}>
      <Text style={style.ayudaSeleccion}>Toca un cliente para seleccionarlo</Text>

      <View style={style.buscador}>
        <Ionicons name="search-outline" size={18} color={colores.textoSuave} />
        <TextInput
          style={style.input}
          value={texto}
          onChangeText={setTexto}
          placeholder="Buscar cliente por nombre o vereda"
          placeholderTextColor={colores.textoSuave}
        />
      </View>
      <FlatList
        data={resultados}
        keyExtractor={(item) => String(item.id_cliente)}
        // Nunca son mas de 6 resultados, por eso no necesita scroll propio:
        // asi evitamos problemas de listas anidadas dentro de un ScrollView.
        scrollEnabled={false}
        style={style.lista}
        ListEmptyComponent={
          <Text style={style.vacio}>No hay clientes que coincidan.</Text>
        }
        renderItem={({ item }) => (
          <Pressable style={style.fila} onPress={() => elegir(item)}>
            <View style={style.filaTexto}>
              <Text style={style.nombre}>{item.nombre}</Text>
              <Text style={style.vereda}>{item.direccion_vereda}</Text>
            </View>
            <View style={style.botonSeleccionar}>
              <Text style={style.botonSeleccionarTexto}>Seleccionar ›</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
};

const style = StyleSheet.create({
  contenedor: {
    gap: 10,
  },
  ayudaSeleccion: {
    fontSize: 13,
    color: colores.textoSuave,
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
  input: {
    flex: 1,
    fontSize: 16,
    color: colores.texto,
    minHeight: 52,
  },
  lista: {
    gap: 8,
  },
  vacio: {
    fontSize: 15,
    color: colores.textoSuave,
    paddingVertical: 10,
  },
  fila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: colores.vidrio,
    borderWidth: 1,
    borderColor: colores.borde,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
  },
  filaTexto: {
    flex: 1,
    gap: 2,
  },
  nombre: {
    fontSize: 16,
    fontWeight: "bold",
    color: colores.texto,
  },
  vereda: {
    fontSize: 14,
    color: colores.textoSuave,
  },
  botonSeleccionar: {
    borderWidth: 1.5,
    borderColor: colores.exito,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  botonSeleccionarTexto: {
    fontSize: 13,
    fontWeight: "700",
    color: colores.exito,
  },
  tarjetaSeleccionada: {
    backgroundColor: colores.primarioClaro,
    borderWidth: 1.5,
    borderColor: colores.exito,
    borderRadius: 16,
    padding: 14,
    gap: 2,
  },
  seleccionadoTexto: {
    fontSize: 13,
    fontWeight: "bold",
    color: colores.exito,
    marginBottom: 2,
  },
  nombreSeleccionado: {
    fontSize: 18,
    fontWeight: "bold",
    color: colores.primario,
  },
  veredaSeleccionada: {
    fontSize: 14,
    color: colores.primarioSuave,
  },
  ayuda: {
    fontSize: 13,
    color: colores.primario,
    marginTop: 6,
  },
});

export default SelectorCliente;
