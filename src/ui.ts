import "./style.css";
import { tablero } from "./model";
import {
  iniciaPartida,
  sePuedeVoltearLaCarta,
  voltearLaCarta,
  sonPareja,
  parejaEncontrada,
  parejaNoEncontrada,
  esPartidaCompleta,
} from "./motor";

// Referencias al DOM
const contenedor = document.getElementById("tablero")!;
const botonInicio = document.getElementById("boton-iniciar")!;
const mensajePartida = document.getElementById("mensaje-partida")!;

const ocultarMensajePartida = (): void => {
  mensajePartida.hidden = true;
  mensajePartida.textContent = "";
};

const mostrarPartidaCompleta = (): void => {
  mensajePartida.textContent = "¡Enhorabuena! Has encontrado todas las parejas.";
  mensajePartida.hidden = false;
};

// Escuchar clic en el botón de iniciar
botonInicio.addEventListener("click", () => {
  if (timeoutParejaNoEncontrada !== null) {
    clearTimeout(timeoutParejaNoEncontrada);
    timeoutParejaNoEncontrada = null;
  }

  reiniciarSeleccion();
  ocultarMensajePartida();
  iniciaPartida(tablero);
  renderizarCartas();
});

// Crear div de carta
const crearCartaDiv = (indice: number): HTMLElement => {
  const cartaDiv = document.createElement("div");
  cartaDiv.classList.add("carta");
  cartaDiv.setAttribute("data-indice", indice.toString());

  const img = document.createElement("img");
  img.setAttribute("data-indice", indice.toString());

  cartaDiv.appendChild(img);
  return cartaDiv;
};

// Pintar las 12 cartas en el tablero
const renderizarCartas = (): void => {
  contenedor.innerHTML = "";

  tablero.cartas.forEach((_carta, indice) => {
    const cartaDiv = crearCartaDiv(indice);
    cartaDiv.addEventListener("click", () => gestionarClick(indice));
    contenedor.appendChild(cartaDiv);
    actualizarCartaVisual(indice);
  });
};

// Variables de control del turno
let indiceSeleccionadoA: number | null = null;
let indiceSeleccionadoB: number | null = null;
let timeoutParejaNoEncontrada: ReturnType<typeof setTimeout> | null = null;

const reiniciarSeleccion = (): void => {
  indiceSeleccionadoA = null;
  indiceSeleccionadoB = null;
};

// Qué pasa al clicar una carta
const gestionarClick = (indice: number): void => {
  if (!sePuedeVoltearLaCarta(tablero, indice)) return;

  voltearLaCarta(tablero, indice);
  actualizarCartaVisual(indice);

  if (indiceSeleccionadoA === null) {
    indiceSeleccionadoA = indice;
    tablero.estadoPartida = "UnaCartaLevantada";
  } else if (indiceSeleccionadoB === null && indice !== indiceSeleccionadoA) {
    indiceSeleccionadoB = indice;
    tablero.estadoPartida = "DosCartasLevantadas";

    const esPareja = sonPareja(
      indiceSeleccionadoA,
      indiceSeleccionadoB,
      tablero
    );

    if (esPareja) {
      parejaEncontrada(tablero, indiceSeleccionadoA, indiceSeleccionadoB);
      actualizarCartaVisual(indiceSeleccionadoA);
      actualizarCartaVisual(indiceSeleccionadoB);
      reiniciarSeleccion();

      if (esPartidaCompleta(tablero)) {
        mostrarPartidaCompleta();
      }
    } else {
      timeoutParejaNoEncontrada = setTimeout(() => {
        parejaNoEncontrada(tablero, indiceSeleccionadoA!, indiceSeleccionadoB!);
        actualizarCartaVisual(indiceSeleccionadoA!);
        actualizarCartaVisual(indiceSeleccionadoB!);
        reiniciarSeleccion();
        timeoutParejaNoEncontrada = null;
      }, 1000);
    }
  }
};

// Actualiza la imagen mostrada según el estado del modelo
const actualizarCartaVisual = (indice: number): void => {
  const carta = tablero.cartas[indice];
  const cartaDiv = contenedor.querySelector(`.carta[data-indice="${indice}"]`)!;
  const img = cartaDiv.querySelector("img")!;

  if (carta.estaVuelta || carta.encontrada) {
    img.src = carta.imagen;
    img.alt = `Carta ${carta.idFoto}`;
    img.hidden = false;
  } else {
    img.removeAttribute("src");
    img.alt = "";
    img.hidden = true;
  }
};
