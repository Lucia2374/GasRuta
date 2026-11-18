import { colores } from "@/constants/colores";
import type { Rol } from "@/database/db";
import { contarUsuarios, crearUsuario, validarCredenciales } from "@/database/usuarios";
import { avisar } from "@/utils/alerta";
import { guardarSesion, leerSesion } from "@/utils/sesion";
import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import { StatusBar } from "expo-status-bar";
import type { ComponentProps, ReactNode } from "react";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from "react-native";

// Estados posibles de esta pantalla: mientras se revisa si ya hay sesion o
// cuentas creadas, al crear la primera cuenta (titular) y al iniciar sesion.
type Modo = "cargando" | "crear_titular" | "iniciar_sesion";

// Fondo a pantalla completa de esta pantalla. Hasta que exista la foto
// assets/images/fondo-login.jpg, se usa un degradado azul profundo en su
// lugar; el dia que la foto este lista, este degradado se puede cambiar por
// un ImageBackground con la misma capa oscura encima.
const FondoLogin = ({ children }: { children: ReactNode }) => (
  <LinearGradient
    colors={[colores.primarioSuave, colores.primario, colores.primarioOscuro]}
    start={{ x: 0, y: 0 }}
    end={{ x: 1, y: 1 }}
    style={style.fondo}
  >
    <StatusBar style="light" />
    {children}
  </LinearGradient>
);

type PropsCampoVidrio = {
  valor: string;
  onCambiar: (texto: string) => void;
  marcadorDePosicion: string;
  icono: ComponentProps<typeof Ionicons>["name"];
  esContrasena?: boolean;
  teclado?: KeyboardTypeOptions;
  capitalizar?: "none" | "words" | "sentences";
  marcarError?: boolean;
};

// Campo de texto "de vidrio" propio de esta pantalla: fondo transparente,
// borde blanco suave y un icono de linea a la derecha. No es el componente
// compartido Campo (ese se queda igual para no afectar otras pantallas).
const CampoVidrio = ({
  valor,
  onCambiar,
  marcadorDePosicion,
  icono,
  esContrasena = false,
  teclado = "default",
  capitalizar = "none",
  marcarError = false,
}: PropsCampoVidrio) => (
  <View style={[style.campo, marcarError && style.campoError]}>
    <TextInput
      style={style.campoInput}
      value={valor}
      onChangeText={onCambiar}
      placeholder={marcadorDePosicion}
      placeholderTextColor="rgba(255,255,255,0.6)"
      secureTextEntry={esContrasena}
      keyboardType={teclado}
      autoCapitalize={capitalizar}
    />
    <Ionicons name={icono} size={20} color="rgba(255,255,255,0.75)" />
  </View>
);

// Boton principal de esta pantalla: degradado naranja, esquinas de 16 y un
// indicador de carga en vez de texto mientras se procesa.
const BotonVidrio = ({
  texto,
  onPress,
  cargando,
  deshabilitado,
}: {
  texto: string;
  onPress: () => void;
  cargando: boolean;
  deshabilitado: boolean;
}) => (
  <Pressable
    onPress={onPress}
    disabled={deshabilitado}
    style={({ pressed }) => [style.boton, (deshabilitado || pressed) && style.botonPresionado]}
  >
    <LinearGradient
      colors={["#FB923C", "#EA580C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={style.botonDegradado}
    >
      {cargando ? (
        <ActivityIndicator color={colores.blanco} />
      ) : (
        <Text style={style.botonTexto}>{texto}</Text>
      )}
    </LinearGradient>
  </Pressable>
);

const MensajeError = ({ texto }: { texto: string }) => (
  <View style={style.cajaError}>
    <Ionicons name="alert-circle" size={18} color={colores.blanco} />
    <Text style={style.cajaErrorTexto}>{texto}</Text>
  </View>
);

// Un panel de inicio de sesion para un rol especifico (titular o asistente),
// con sus propios campos de usuario/contraseña, para que cada persona use
// siempre la misma tarjeta y no se confunda con la del otro rol.
type PropsPanelLogin = {
  etiqueta: string;
  icono: ComponentProps<typeof Ionicons>["name"];
  usuario: string;
  onCambiarUsuario: (texto: string) => void;
  contrasena: string;
  onCambiarContrasena: (texto: string) => void;
  error: string;
  cargando: boolean;
  onIngresar: () => void;
};

const PanelLogin = ({
  etiqueta,
  icono,
  usuario,
  onCambiarUsuario,
  contrasena,
  onCambiarContrasena,
  error,
  cargando,
  onIngresar,
}: PropsPanelLogin) => (
  <View style={style.tarjetaContenedor}>
    <BlurView intensity={40} tint="dark" style={style.tarjeta}>
      <View style={style.tarjetaContenido}>
        <View style={style.etiquetaPanelFila}>
          <Ionicons name={icono} size={18} color={colores.acento} />
          <Text style={style.etiquetaPanel}>{etiqueta}</Text>
        </View>

        <CampoVidrio
          valor={usuario}
          onCambiar={onCambiarUsuario}
          marcadorDePosicion="Usuario"
          icono="person-outline"
        />
        <CampoVidrio
          valor={contrasena}
          onCambiar={onCambiarContrasena}
          marcadorDePosicion="Contraseña"
          icono="lock-closed-outline"
          esContrasena
        />

        {error.length > 0 && <MensajeError texto={error} />}

        <BotonVidrio
          texto={`Ingresar como ${etiqueta.toLowerCase()}`}
          onPress={onIngresar}
          cargando={cargando}
          deshabilitado={cargando}
        />
      </View>
    </BlurView>
  </View>
);

// Pantalla de entrada de la app. Es la unica pantalla sin proteger por sesion,
// porque es ella la que crea o revisa la sesion.
const Index = () => {
  const db = useSQLiteContext();
  const [modo, setModo] = useState<Modo>("cargando");

  // Panel de inicio de sesion del titular.
  const [usuarioTitular, setUsuarioTitular] = useState("");
  const [contrasenaTitular, setContrasenaTitular] = useState("");
  const [errorLoginTitular, setErrorLoginTitular] = useState("");
  const [enviandoLoginTitular, setEnviandoLoginTitular] = useState(false);

  // Panel de inicio de sesion del asistente.
  const [usuarioAsistente, setUsuarioAsistente] = useState("");
  const [contrasenaAsistente, setContrasenaAsistente] = useState("");
  const [errorLoginAsistente, setErrorLoginAsistente] = useState("");
  const [enviandoLoginAsistente, setEnviandoLoginAsistente] = useState(false);

  // Campos del formulario de creacion del titular.
  const [nombre, setNombre] = useState("");
  const [usuarioNuevo, setUsuarioNuevo] = useState("");
  const [contrasenaNueva, setContrasenaNueva] = useState("");
  const [confirmarContrasena, setConfirmarContrasena] = useState("");
  const [erroresTitular, setErroresTitular] = useState({
    nombre: false,
    usuario: false,
    contrasena: false,
    confirmar: false,
  });
  const [errorTitular, setErrorTitular] = useState("");
  const [creandoTitular, setCreandoTitular] = useState(false);

  useEffect(() => {
    // Si ya hay una sesion guardada en el celular, se entra directo sin pedir nada.
    const verificarEstadoInicial = async () => {
      const sesionGuardada = await leerSesion();
      if (sesionGuardada) {
        router.replace("/inicio");
        return;
      }

      const total = await contarUsuarios(db);
      setModo(total === 0 ? "crear_titular" : "iniciar_sesion");
    };

    verificarEstadoInicial();
  }, [db]);

  const manejarCrearTitular = async () => {
    const sinNombre = nombre.trim().length === 0;
    const sinUsuario = usuarioNuevo.trim().length === 0;
    const contrasenaCorta = contrasenaNueva.length < 3;
    const noCoincide = contrasenaNueva !== confirmarContrasena;

    setErroresTitular({
      nombre: sinNombre,
      usuario: sinUsuario,
      contrasena: contrasenaCorta,
      confirmar: noCoincide,
    });

    if (sinNombre || sinUsuario || contrasenaCorta || noCoincide) {
      setErrorTitular(
        noCoincide && !contrasenaCorta
          ? "Las contraseñas no coinciden."
          : "Revisa los campos marcados en rojo."
      );
      return;
    }

    setErrorTitular("");
    setCreandoTitular(true);
    try {
      const usuarioCreado = await crearUsuario(db, {
        nombre,
        nombreUsuario: usuarioNuevo,
        contrasena: contrasenaNueva,
      });

      await guardarSesion({
        id_usuario: usuarioCreado.id_usuario,
        nombre: usuarioCreado.nombre,
        nombre_usuario: usuarioCreado.nombre_usuario,
        rol: usuarioCreado.rol,
      });

      router.replace("/inicio");
    } catch (error) {
      // RNF-04: si falla la escritura en SQLite se avisa con Alert, sin que
      // la app se cierre.
      const mensaje =
        error instanceof Error ? error.message : "No se pudo crear la cuenta.";
      setErrorTitular(mensaje);
      avisar("No se pudo crear la cuenta", mensaje);
    } finally {
      setCreandoTitular(false);
    }
  };

  // Un solo manejador para los dos paneles de login: cada panel pasa su
  // rol esperado, sus propios campos y sus propios setters de error/carga.
  // Si las credenciales son correctas pero son de la otra cuenta (por
  // ejemplo, se escribe al asistente en el panel del titular), se avisa en
  // vez de dejar entrar con el rol equivocado.
  const manejarIniciarSesion = async (
    rolEsperado: Rol,
    usuario: string,
    contrasena: string,
    setError: (mensaje: string) => void,
    setEnviando: (valor: boolean) => void
  ) => {
    if (usuario.trim().length === 0 || contrasena.length === 0) {
      setError("Escribe el usuario y la contraseña.");
      return;
    }

    setError("");
    setEnviando(true);
    try {
      const usuarioEncontrado = await validarCredenciales(db, usuario, contrasena);
      if (!usuarioEncontrado) {
        setError("Usuario o contraseña incorrectos.");
        return;
      }

      if (usuarioEncontrado.rol !== rolEsperado) {
        setError(
          rolEsperado === "TITULAR"
            ? "Esa cuenta no es la del titular."
            : "Esa cuenta no es la del asistente."
        );
        return;
      }

      await guardarSesion({
        id_usuario: usuarioEncontrado.id_usuario,
        nombre: usuarioEncontrado.nombre,
        nombre_usuario: usuarioEncontrado.nombre_usuario,
        rol: usuarioEncontrado.rol,
      });

      router.replace("/inicio");
    } finally {
      setEnviando(false);
    }
  };

  if (modo === "cargando") {
    return (
      <FondoLogin>
        <View style={style.contenedorCentrado}>
          <ActivityIndicator color={colores.blanco} size="large" />
        </View>
      </FondoLogin>
    );
  }

  const esCrearTitular = modo === "crear_titular";

  return (
    <FondoLogin>
      <KeyboardAvoidingView
        style={style.contenedor}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={style.contenido}
          keyboardShouldPersistTaps="handled"
        >
          <View style={style.encabezado}>
            <View style={style.logo}>
              <Ionicons name="flame" size={32} color={colores.acento} />
            </View>
            <Text style={style.titulo}>
              {esCrearTitular ? "Crear cuenta del titular" : "Ingresar"}
            </Text>
            <Text style={style.subtitulo}>
              {esCrearTitular
                ? "Configura la cuenta principal del negocio"
                : "Cada uno ingresa con su propia cuenta"}
            </Text>
          </View>

          {esCrearTitular ? (
            <View style={style.tarjetaContenedor}>
              <BlurView intensity={40} tint="dark" style={style.tarjeta}>
                <View style={style.tarjetaContenido}>
                  <CampoVidrio
                    valor={nombre}
                    onCambiar={setNombre}
                    marcadorDePosicion="Nombre completo"
                    icono="person-outline"
                    capitalizar="words"
                    marcarError={erroresTitular.nombre}
                  />
                  <CampoVidrio
                    valor={usuarioNuevo}
                    onCambiar={setUsuarioNuevo}
                    marcadorDePosicion="Nombre de usuario"
                    icono="person-outline"
                    marcarError={erroresTitular.usuario}
                  />
                  <CampoVidrio
                    valor={contrasenaNueva}
                    onCambiar={setContrasenaNueva}
                    marcadorDePosicion="Contraseña (mínimo 3 caracteres)"
                    icono="lock-closed-outline"
                    esContrasena
                    marcarError={erroresTitular.contrasena}
                  />
                  <CampoVidrio
                    valor={confirmarContrasena}
                    onCambiar={setConfirmarContrasena}
                    marcadorDePosicion="Confirmar contraseña"
                    icono="lock-closed-outline"
                    esContrasena
                    marcarError={erroresTitular.confirmar}
                  />

                  {errorTitular.length > 0 && <MensajeError texto={errorTitular} />}

                  <BotonVidrio
                    texto="Crear cuenta"
                    onPress={manejarCrearTitular}
                    cargando={creandoTitular}
                    deshabilitado={creandoTitular}
                  />
                </View>
              </BlurView>
            </View>
          ) : (
            <>
              <PanelLogin
                etiqueta="Titular"
                icono="ribbon-outline"
                usuario={usuarioTitular}
                onCambiarUsuario={setUsuarioTitular}
                contrasena={contrasenaTitular}
                onCambiarContrasena={setContrasenaTitular}
                error={errorLoginTitular}
                cargando={enviandoLoginTitular}
                onIngresar={() =>
                  manejarIniciarSesion(
                    "TITULAR",
                    usuarioTitular,
                    contrasenaTitular,
                    setErrorLoginTitular,
                    setEnviandoLoginTitular
                  )
                }
              />

              <PanelLogin
                etiqueta="Asistente"
                icono="person-outline"
                usuario={usuarioAsistente}
                onCambiarUsuario={setUsuarioAsistente}
                contrasena={contrasenaAsistente}
                onCambiarContrasena={setContrasenaAsistente}
                error={errorLoginAsistente}
                cargando={enviandoLoginAsistente}
                onIngresar={() =>
                  manejarIniciarSesion(
                    "ASISTENTE",
                    usuarioAsistente,
                    contrasenaAsistente,
                    setErrorLoginAsistente,
                    setEnviandoLoginAsistente
                  )
                }
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </FondoLogin>
  );
};

const style = StyleSheet.create({
  fondo: {
    flex: 1,
  },
  contenedor: {
    flex: 1,
  },
  contenido: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 70,
    paddingBottom: 40,
    gap: 22,
    justifyContent: "center",
  },
  contenedorCentrado: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  encabezado: {
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colores.blanco,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  titulo: {
    fontSize: 28,
    fontWeight: "bold",
    color: colores.blanco,
    textAlign: "center",
  },
  subtitulo: {
    fontSize: 15,
    color: "rgba(255,255,255,0.85)",
    textAlign: "center",
  },
  tarjetaContenedor: {
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  tarjeta: {
    backgroundColor: "rgba(15,39,71,0.35)",
  },
  tarjetaContenido: {
    padding: 24,
    gap: 16,
  },
  etiquetaPanelFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 2,
  },
  etiquetaPanel: {
    fontSize: 17,
    fontWeight: "bold",
    color: colores.blanco,
  },
  campo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 52,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  campoError: {
    borderColor: colores.error,
  },
  campoInput: {
    flex: 1,
    fontSize: 16,
    color: colores.blanco,
    minHeight: 52,
  },
  boton: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 4,
  },
  botonPresionado: {
    opacity: 0.85,
  },
  botonDegradado: {
    minHeight: 54,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  botonTexto: {
    color: colores.blanco,
    fontSize: 17,
    fontWeight: "bold",
  },
  cajaError: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(220,38,38,0.35)",
    borderRadius: 12,
    padding: 12,
  },
  cajaErrorTexto: {
    flex: 1,
    color: colores.blanco,
    fontSize: 14,
    fontWeight: "600",
  },
});

export default Index;
