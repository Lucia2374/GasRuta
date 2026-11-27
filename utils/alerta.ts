import { Alert, Platform } from "react-native";
export const avisar = (titulo: string, mensaje: string): void => {
  if (Platform.OS === "web") {
    window.alert(`${titulo}\n\n${mensaje}`);
    return;
  }
  Alert.alert(titulo, mensaje);
};
export const confirmar = (
  titulo: string,
  mensaje: string,
  textoConfirmar: string,
  alConfirmar: () => void
): void => {
  if (Platform.OS === "web") {
    if (window.confirm(`${titulo}\n\n${mensaje}`)) {
      alConfirmar();
    }
    return;
  }

  Alert.alert(titulo, mensaje, [
    { text: "Cancelar", style: "cancel" },
    { text: textoConfirmar, onPress: alConfirmar },
  ]);
};
