
export const formatoPesos = (valor: number): string => {
  const entero = Math.max(0, Math.round(valor));
  const texto = String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `$ ${texto}`;
};

export const textoANumero = (texto: string): number => {
  const limpio = texto.replace(/[^0-9]/g, "");
  if (limpio.length === 0) {
    return 0;
  }
  return Number(limpio);
};


export const formatoFecha = (fecha: number): string => {
  const fechaObjeto = new Date(fecha);
  const dia = String(fechaObjeto.getDate()).padStart(2, "0");
  const mes = String(fechaObjeto.getMonth() + 1).padStart(2, "0");
  const anio = fechaObjeto.getFullYear();
  return `${dia}/${mes}/${anio}`;
};

export const diasDesde = (fecha: number): number => {
  const unDiaEnMs = 24 * 60 * 60 * 1000;
  const diferencia = Date.now() - fecha;
  return Math.floor(diferencia / unDiaEnMs);
};

export const inicioDelDia = (fecha: number): number => {
  const dia = new Date(fecha);
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate()).getTime();
};
