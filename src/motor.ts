import { Carta, Tablero } from "./model";

// --- Barajar las cartas (algoritmo Fisher-Yates) ---
export const barajarCartas = (cartas: Carta[]): Carta[] => {
  const arrayCopia = [...cartas];
  for (let i = arrayCopia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arrayCopia[i], arrayCopia[j]] = [arrayCopia[j], arrayCopia[i]];
  }
  return arrayCopia;
};

// --- Verificar si una carta se puede voltear ---
export const sePuedeVoltearLaCarta = (
  tablero: Tablero,
  indice: number
): boolean => {
  if (
    tablero.estadoPartida === "PartidaNoIniciada" ||
    tablero.estadoPartida === "PartidaCompleta"
  ) {
    return false;
  }

  const carta = tablero.cartas[indice];
  const yaHayDosVolteadas = tablero.estadoPartida === "DosCartasLevantadas";
  return !carta.encontrada && !carta.estaVuelta && !yaHayDosVolteadas;
};

// --- Voltear una carta ---
export const voltearLaCarta = (tablero: Tablero, indice: number): void => {
  tablero.cartas[indice].estaVuelta = true;
};

// --- Comprobar si dos cartas son pareja ---
export const sonPareja = (
  indiceA: number,
  indiceB: number,
  tablero: Tablero
): boolean => {
  return tablero.cartas[indiceA].idFoto === tablero.cartas[indiceB].idFoto;
};

// --- Marcar una pareja como encontrada y comprobar si la partida termina ---
export const parejaEncontrada = (
  tablero: Tablero,
  indiceA: number,
  indiceB: number
): void => {
  tablero.cartas[indiceA].encontrada = true;
  tablero.cartas[indiceB].encontrada = true;

  if (esPartidaCompleta(tablero)) {
    tablero.estadoPartida = "PartidaCompleta";
  } else {
    tablero.estadoPartida = "CeroCartasLevantadas";
  }
};

// --- Volver dos cartas boca abajo si no son pareja ---
export const parejaNoEncontrada = (
  tablero: Tablero,
  indiceA: number,
  indiceB: number
): void => {
  tablero.cartas[indiceA].estaVuelta = false;
  tablero.cartas[indiceB].estaVuelta = false;
  tablero.estadoPartida = "CeroCartasLevantadas";
};

// --- Comprobar si la partida está completa ---
export const esPartidaCompleta = (tablero: Tablero): boolean => {
  return tablero.cartas.every((carta) => carta.encontrada);
};

// --- Iniciar la partida ---
export const iniciaPartida = (tablero: Tablero): void => {
  const cartasBarajadas = barajarCartas(tablero.cartas).map((carta) => ({
    ...carta,
    estaVuelta: false,
    encontrada: false,
  }));

  tablero.cartas = cartasBarajadas;
  tablero.estadoPartida = "CeroCartasLevantadas";
};
