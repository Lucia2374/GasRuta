import { colores } from "@/constants/colores";
import { BlurView } from "expo-blur";
import type { ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";

type Props = {
  children: ReactNode;
  estilo?: ViewStyle;
};

// Tarjeta de vidrio esmerilado (igual que la del login): BlurView con tinte
// oscuro, esquinas muy redondeadas y borde blanco translucido. Se usa para
// totales, listas y formularios.
const Tarjeta = ({ children, estilo }: Props) => {
  return (
    <View style={style.contenedor}>
      <BlurView intensity={40} tint="dark" style={style.blur}>
        <View style={[style.contenido, estilo]}>{children}</View>
      </BlurView>
    </View>
  );
};

const style = StyleSheet.create({
  contenedor: {
    alignSelf: "stretch",
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colores.borde,
  },
  blur: {
    backgroundColor: "rgba(15,39,71,0.35)",
  },
  contenido: {
    padding: 18,
  },
});

export default Tarjeta;
