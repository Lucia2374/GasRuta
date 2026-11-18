import { colores } from "@/constants/colores";
import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";

type Props = {
  idTipoCliente: number;
};

// Etiqueta de color que muestra si un cliente es Hogar veredal (1) o
// Establecimiento comercial (2).
const EtiquetaTipo = ({ idTipoCliente }: Props) => {
  const esHogar = idTipoCliente === 1;
  const colorTexto = esHogar ? colores.hogarTexto : colores.negocioTexto;

  return (
    <View
      style={[style.etiqueta, { backgroundColor: esHogar ? colores.hogar : colores.negocio }]}
    >
      <Ionicons name={esHogar ? "home-outline" : "storefront-outline"} size={14} color={colorTexto} />
      <Text style={[style.texto, { color: colorTexto }]}>{esHogar ? "Hogar" : "Negocio"}</Text>
    </View>
  );
};

const style = StyleSheet.create({
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  texto: {
    fontSize: 13,
    fontWeight: "bold",
  },
});

export default EtiquetaTipo;
