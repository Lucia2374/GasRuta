// Paleta de colores de GasRuta.
// Tema oscuro tipo "vidrio esmerilado" (glassmorphism), igual al de la
// pantalla de login: fondo azul profundo, tarjetas con blur y texto claro.
// Naranja "llama de gas" como acento para botones y estados activos.
export const colores = {
  // Azul profundo (marca) y su variante suave para fondos tipo degradado.
  primario: "#0F2747",
  primarioSuave: "#1E3A63",
  primarioOscuro: "#081B30",
  // Insignias/íconos claros que flotan sobre las tarjetas oscuras (no es el
  // fondo de una superficie, es el "parche" de color detrás de un ícono).
  primarioClaro: "#E7ECF3",

  // Naranja llama (acento) y su variante clara para insignias/íconos.
  acento: "#F97316",
  acentoSuave: "#FFF1E6",

  // Fondo general de las pantallas: azul profundo (antes era claro).
  fondo: "#0B1D33",
  // Superficie de tarjetas/inputs: vidrio translúcido sobre el fondo oscuro.
  superficie: "rgba(255,255,255,0.08)",

  // Efecto "vidrio": tarjetas y filas de lista translúcidas con borde claro.
  vidrio: "rgba(255,255,255,0.08)",
  vidrioBorde: "rgba(255,255,255,0.18)",

  // Degradado de arriba hacia abajo (login y encabezados "hero").
  degradadoInicio: "#1E3A63",
  degradadoMedio: "#0F2747",
  degradadoFin: "#081B30",

  // Texto: claro sobre el fondo oscuro.
  texto: "#F8FAFC",
  textoSuave: "rgba(248,250,252,0.72)",
  borde: "rgba(255,255,255,0.35)",
  blanco: "#FFFFFF",

  // Etiquetas de tipo de cliente: insignias claras, legibles sobre vidrio oscuro.
  hogar: "#FFF1E6",
  hogarTexto: "#C2410C",
  negocio: "#E7ECF3",
  negocioTexto: "#0F2747",

  // Avisos.
  error: "#DC2626",
  errorSuave: "rgba(220,38,38,0.35)",
  exito: "#16A34A",
  exitoSuave: "#EAF7EE",
  alerta: "#D97706",
};

export default colores;
