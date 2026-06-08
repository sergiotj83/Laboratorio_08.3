import { describe, expect, it } from "vitest";
import { Tablero, Carta } from "./model";
import {
  barajarCartas,
  sePuedeVoltearLaCarta,
  voltearLaCarta,
  sonPareja,
  parejaEncontrada,
  parejaNoEncontrada,
  esPartidaCompleta,
  iniciaPartida,
} from "./motor";

const crearCarta = (idFoto: number): Carta => ({
  idFoto,
  imagen: `img-${idFoto}`,
  estaVuelta: false,
  encontrada: false,
});

const crearTablero = (cartas: Carta[], estado: Tablero["estadoPartida"]): Tablero => ({
  cartas,
  estadoPartida: estado,
});

describe("motor", () => {
  it("baraja las cartas sin perder elementos", () => {
    const cartas = [1, 2, 3, 1, 2, 3].map(crearCarta);
    const barajadas = barajarCartas(cartas);

    expect(barajadas).toHaveLength(6);
    expect(barajadas.map((c) => c.idFoto).sort()).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("permite seguir jugando tras una pareja no encontrada", () => {
    const tablero = crearTablero(
      [crearCarta(1), crearCarta(2), crearCarta(1), crearCarta(2)],
      "DosCartasLevantadas"
    );

    voltearLaCarta(tablero, 0);
    voltearLaCarta(tablero, 1);
    parejaNoEncontrada(tablero, 0, 1);

    expect(tablero.estadoPartida).toBe("CeroCartasLevantadas");
    expect(sePuedeVoltearLaCarta(tablero, 2)).toBe(true);
  });

  it("detecta parejas y completa la partida", () => {
    const tablero = crearTablero(
      [crearCarta(1), crearCarta(1), crearCarta(2), crearCarta(2)],
      "DosCartasLevantadas"
    );

    expect(sonPareja(0, 1, tablero)).toBe(true);
    parejaEncontrada(tablero, 0, 1);
    expect(tablero.cartas[0].encontrada).toBe(true);
    expect(tablero.estadoPartida).toBe("CeroCartasLevantadas");

    parejaEncontrada(tablero, 2, 3);
    expect(esPartidaCompleta(tablero)).toBe(true);
    expect(tablero.estadoPartida).toBe("PartidaCompleta");
  });

  it("inicia la partida con cartas boca abajo", () => {
    const tablero = crearTablero(
      [
        { ...crearCarta(1), estaVuelta: true, encontrada: true },
        { ...crearCarta(2), estaVuelta: true },
      ],
      "PartidaCompleta"
    );

    iniciaPartida(tablero);

    expect(tablero.estadoPartida).toBe("CeroCartasLevantadas");
    expect(tablero.cartas.every((c) => !c.estaVuelta && !c.encontrada)).toBe(true);
  });
});
