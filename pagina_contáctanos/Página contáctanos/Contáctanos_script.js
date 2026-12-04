/*
=================================
== Funcionamiento de la alerta ==
=================================
*/

const formulario = document.querySelector(".formulario")
const btn = document.querySelector(".botonAlerta")
const alerta = document.getElementById("Alerta")
let temporizador

btn.addEventListener("click", (e) => {
    e.preventDefault();

    alerta.classList.add("mostrar");

    clearTimeout(temporizador)
    temporizador = setTimeout(() => {
        alerta.classList.remove("mostrar");
    }, 4000);
    formulario.reset();
});