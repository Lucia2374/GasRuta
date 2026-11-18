import { colores } from "@/constants/colores";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

type Props = {
  texto: string;
  onPress: () => void;
  variante?: "primario" | "secundario" | "peligro";
  deshabilitado?: boolean;
};

// Boton grande en forma de pildora, facil de tocar para usuarios con poca
// experiencia con el celular. El primario lleva una flecha en un circulo
// blanco a la derecha. La variante secundaria se usa para acciones menos
// importantes, y la de peligro para acciones que no se pueden deshacer
// (como eliminar un cliente).
const Boton = ({ texto, onPress, variante = "primario", deshabilitado = false }: Props) => {
  const esSecundario = variante === "secundario";
  const esPeligro = variante === "peligro";
  const esPrimario = !esSecundario && !esPeligro;

  const estiloBoton = esPeligro
    ? style.botonPeligro
    : esSecundario
      ? style.botonSecundario
      : style.botonPrimario;

  const estiloTexto = esSecundario ? style.textoSecundario : style.textoPrimario;

  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      style={({ pressed }) => [
        style.boton,
        estiloBoton,
        deshabilitado && style.botonDeshabilitado,
        pressed && !deshabilitado && style.botonPresionado,
      ]}
    >
      <Text style={[estiloTexto, esPrimario && style.textoConFlecha]}>{texto}</Text>
      {esPrimario && (
        <View style={style.circuloFlecha}>
          <Ionicons name="arrow-forward" size={18} color={colores.primario} />
        </View>
      )}
    </Pressable>
  );
};

const style = StyleSheet.create({
  boton: {
    minHeight: 56,
    borderRadius: 999,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    shadowColor: "#0F2747",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 3,
  },
  botonPrimario: {
    backgroundColor: colores.acento,
  },
  botonSecundario: {
    backgroundColor: colores.superficie,
    borderWidth: 1.5,
    borderColor: colores.borde,
  },
  botonPeligro: {
    backgroundColor: colores.error,
  },
  botonDeshabilitado: {
    opacity: 0.5,
  },
  botonPresionado: {
    opacity: 0.85,
  },
  textoPrimario: {
    color: colores.blanco,
    fontSize: 17,
    fontWeight: "bold",
  },
  textoSecundario: {
    color: colores.texto,
    fontSize: 17,
    fontWeight: "bold",
  },
  textoConFlecha: {
    flex: 1,
    textAlign: "center",
    marginLeft: 36,
  },
  circuloFlecha: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colores.blanco,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default Boton;
