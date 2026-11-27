import * as Crypto from "expo-crypto";
export const calcularHash = async (
  nombreUsuario: string,
  contrasena: string
): Promise<string> => {
  const textoConSal = `${nombreUsuario.trim().toLowerCase()}:${contrasena}`;
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    textoConSal
  );
};

export default calcularHash;
