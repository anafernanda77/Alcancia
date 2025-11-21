// miScript.js (versión robusta)
 
// --- Helpers para storage seguros ---
function leerMovimientosDesdeStorage() {
  try {
    const raw = localStorage.getItem("movimientos");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn("Error parseando movimientos desde localStorage:", e);
    return [];
  }
}
 
function guardarMovimientosEnStorage(arr) {
  try {
    // guardamos sólo si es array
    if (!Array.isArray(arr)) {
      console.error("guardarMovimientosEnStorage: lo que quieres guardar no es un array", arr);
      return;
    }
    localStorage.setItem("movimientos", JSON.stringify(arr));
  } catch (e) {
    console.error("Error guardando movimientos en localStorage:", e);
  }
}
 
// --- Inicializar saldo y movimientos (asegurando que existen) ---
let saldo = Number(localStorage.getItem("saldo")) || 0;
 
// Esto asegura que 'movimientos' exista incluso si algo más lo borra
window.movimientos = leerMovimientosDesdeStorage(); // lo ponemos en window para debugging fácil
let movimientos = window.movimientos; // referencia local también
 
// --- Referencias DOM ---
const saldoSpan = document.getElementById("saldo");
const listaMovimientos = document.getElementById("lista-movimientos");
 
const inputAgregar = document.getElementById("input-agregar");
const inputRetirar = document.getElementById("input-retirar");
 
const btnAgregar = document.getElementById("btn-agregar");
const btnRetirar = document.getElementById("btn-retirar");
 
// --- Funciones UI ---
function actualizarPantalla() {
  if (saldoSpan) saldoSpan.textContent = saldo;
  if (listaMovimientos) {
    listaMovimientos.innerHTML = "";
    movimientos.forEach(m => {
      const li = document.createElement("li");
      li.textContent = `${m.tipo} $${m.cantidad}`;
      listaMovimientos.appendChild(li);
    });
  }
}
 
// --- Guardar seguro (usa el helper) ---
function guardarTodo() {
  try {
    localStorage.setItem("saldo", String(saldo));
    // actualizamos window.movimientos por si accedes desde consola
    window.movimientos = movimientos;
    guardarMovimientosEnStorage(movimientos);
  } catch (e) {
    console.error("Error en guardarTodo():", e);
  }
}
 
// --- Eventos ---
if (btnAgregar) {
  btnAgregar.addEventListener("click", () => {
    const cantidad = Number(inputAgregar.value);
    if (!(cantidad > 0)) {
      alert("Ingresa una cantidad válida para agregar");
      return;
    }
    saldo += cantidad;
    movimientos.push({ tipo: "Agregado", cantidad });
    guardarTodo();
    actualizarPantalla();
    inputAgregar.value = "";
  });
} else {
  console.warn("btnAgregar no encontrado en el DOM");
}
 
if (btnRetirar) {
  btnRetirar.addEventListener("click", () => {
    const cantidad = Number(inputRetirar.value);
    if (!(cantidad > 0)) {
      alert("Ingresa una cantidad válida para retirar");
      return;
    }
    if (cantidad > saldo) {
      alert("Saldo insuficiente");
      return;
    }
    saldo -= cantidad;
    movimientos.push({ tipo: "Retirado", cantidad });
    guardarTodo();
    actualizarPantalla();
    inputRetirar.value = "";
  });
} else {
  console.warn("btnRetirar no encontrado en el DOM");
}
 
// --- Inicializar UI ---
actualizarPantalla();
 
// --- DEBUG helper: muestra el estado en consola si ejecutas 'estadoAlcancia()' ---
window.estadoAlcancia = function() {
  console.log({ saldo, movimientos });
};
 