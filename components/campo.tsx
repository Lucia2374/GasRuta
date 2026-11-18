import { colores } from "@/constants/colores";
import { StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from "react-native";

type Props = {
  etiqueta: string;
  valor: string;
  onCambiar: (texto: string) => void;
  marcarError?: boolean;
  esContrasena?: boolean;
  teclado?: KeyboardTypeOptions;
  capitalizar?: "none" | "words" | "sentences";
  marcadorDePosicion?: string;
  prefijo?: string;
};

// Campo de formulario reutilizable: una etiqueta arriba y un TextInput con
// fondo blanco abajo. Cuando marcarError es true el borde se pone rojo.
// El prefijo (por ejemplo "$") se muestra fijo a la izquierda del texto,
// para los campos cuyo valor es un monto en pesos.
const Campo = ({
  etiqueta,
  valor,
  onCambiar,
  marcarError = false,
  esContrasena = false,
  teclado = "default",
  capitalizar = "none",
  marcadorDePosicion,
  prefijo,
}: Props) => {
  return (
    <View style={style.contenedor}>
      <Text style={style.etiqueta}>{etiqueta}</Text>
      <View style={[style.input, marcarError && style.inputError]}>
        {prefijo && <Text style={style.prefijo}>{prefijo}</Text>}
        <TextInput
          style={style.textoInput}
          value={valor}
          onChangeText={onCambiar}
          secureTextEntry={esContrasena}
          keyboardType={teclado}
          autoCapitalize={capitalizar}
          placeholder={marcadorDePosicion}
          placeholderTextColor={colores.textoSuave}
        />
      </View>
    </View>
  );
};

const style = StyleSheet.create({
  contenedor: {
    gap: 6,
  },
  etiqueta: {
    fontSize: 13,
    fontWeight: "600",
    color: colores.textoSuave,
  },
  input: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colores.borde,
    borderRadius: 16,
    paddingHorizontal: 14,
    backgroundColor: colores.superficie,
  },
  inputError: {
    borderColor: colores.error,
  },
  prefijo: {
    fontSize: 18,
    fontWeight: "700",
    color: colores.textoSuave,
  },
  textoInput: {
    flex: 1,
    fontSize: 18,
    color: colores.texto,
    minHeight: 52,
  },
});

export default Campo;
