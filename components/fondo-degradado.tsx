import { colores } from "@/constants/colores";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";

type Props = {
  children: ReactNode;
};

// Fondo "hero" con el mismo degradado azul profundo que la pantalla de
// login, para mantener una sola apariencia en toda la app.
const FondoDegradado = ({ children }: Props) => {
  return (
    <LinearGradient
      colors={[colores.primarioSuave, colores.primario, colores.primarioOscuro]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={style.degradado}
    >
      {children}
    </LinearGradient>
  );
};

const style = StyleSheet.create({
  degradado: {
    flex: 1,
  },
});

export default FondoDegradado;
