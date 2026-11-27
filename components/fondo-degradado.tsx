import { colores } from "@/constants/colores";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { StyleSheet } from "react-native";

type Props = {
  children: ReactNode;
};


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
