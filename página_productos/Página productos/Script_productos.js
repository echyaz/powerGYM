
/*
============================
== Datos de los productos ==
============================
*/

const productos = [
    { id: 1, nombre: "LAB Nutrition Proteína Hidrolizada",    precio: 149.00, categoria: "suplementos", imagen: "Imágenes/Productos/Producto 2.jpg" },
    { id: 2, nombre: "Proteína Universe Nutrition Whey Pro",  precio: 64.90,  categoria: "suplementos", imagen: "Imágenes/Productos/Producto 4.webp" },
    { id: 3, nombre: "Lifting Straps de algodón W1",          precio: 59.00,  categoria: "accesorios",  imagen: "Imágenes/Productos/Producto 6.webp" },
    { id: 4, nombre: "Cinturón de Cuero para levantamiento",  precio: 149.00, categoria: "accesorios",  imagen: "Imágenes/Productos/Producto 7.jpg" },
    { id: 5, nombre: "Vegan Protein Fit Fun",                 precio: 149.00, categoria: "suplementos", imagen: "Imágenes/Productos/Producto 5.webp" },
    { id: 6, nombre: "Guantes Training Adidas Gym",           precio: 99.90,  categoria: "accesorios",  imagen: "Imágenes/Productos/Producto 8.webp" }
];

/*
============================
== Elementos de la página ==
============================
*/

const contenedor       = document.getElementById("lista_productos"); /* Contenedor de las tarjetas de los productos */
const textoResultados  = document.querySelector(".resultados"); /* Texto de resultados del filtro para pantallas grandes */
const selectorOrden    = document.querySelector(".filtro_orden"); /* Filtro de orden */
const formBuscador     = document.getElementById("buscador"); /* Contenedor del buscador del header */
const campoBusqueda    = document.getElementById("buscador1"); /* Casilla de texto del buscador */

/*
====================================================
== Estado inicial de los filtros (Predeterminado) ==
====================================================
(Sin filtros)
*/

const estado = {
    categoria: "todos",     // "todos" o la categoría elegida
    rangos: new Set(),      // rangos de precio marcados. Ej: "0-50", "50-100"
    orden: "1",             // 1 = predeterminado, 2 = mayor a menor, 3 = menor a mayor
    busqueda: ""            // texto escrito en el buscador del header
};

/*
========================
== Funciones de apoyo ==
========================
*/

/* Pasa a minúsculas y quita las tildes de las palabras */
// Ejemplo: Proteína -> proteina

function normalizar(texto){
    return texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/* Le da un formato de texto al precio de cada producto */

function formatearPrecio(precio){
    return `S/ ${precio.toFixed(2)}`;
}

/*
=====================================
== Conexión con el carrito         ==
=====================================
Usa las funciones de almacen.js (leerCarrito / agregarProducto),
el mismo carrito (localStorage) que usan Membresías y carrito.html.
*/

/* Ícono que se muestra en el carrito según la categoría */
function iconoPorCategoria(categoria){
    return categoria === "suplementos" ? "🥤" : "🏋️";
}

/* Agrega el producto al carrito. Devuelve false si ya llegó al máximo */
function agregarAlCarrito(producto){
    const id = String(producto.id); // como texto: así lo busca carrito.html
    const enCarrito = leerCarrito().find(item => item.id === id);

    if (enCarrito && enCarrito.cantidad >= enCarrito.max){
        return false;
    }

    agregarProducto({
        id: id,
        nombre: producto.nombre,
        precio: producto.precio,
        icono: iconoPorCategoria(producto.categoria),
        detalles: [producto.categoria === "suplementos" ? "Suplementos" : "Accesorios"]
    });
    return true;
}

/* Mensaje breve en el botón después de pulsarlo */
function avisarEnBoton(boton, texto){
    boton.textContent = texto;
    boton.disabled = true;
    setTimeout(() => {
        boton.textContent = "Añadir al carrito";
        boton.disabled = false;
    }, 1200);
}

/*
==============================
== Creación de las tarjetas ==
==============================
*/

function crearTarjeta(producto){

    /* Caja contenedora */
    const tarjeta = document.createElement("div");
    tarjeta.className = "producto";
    tarjeta.dataset.id = producto.id;

    /* Imagen */
    const imagen = document.createElement("img");
    imagen.className = "imagen_producto";
    imagen.src = producto.imagen;
    imagen.alt = producto.nombre;

    /* Caja que contiene al nombre y precio */
    const cajaTexto = document.createElement("div");
    cajaTexto.className = "caja_texto_producto";

    /* Nombre */
    const nombre = document.createElement("p");
    nombre.className = "texto_producto";

    nombre.textContent = producto.nombre;

    /* Precio */
    const precio = document.createElement("p");
    precio.className = "precio_producto";
    precio.textContent = formatearPrecio(producto.precio);

    /* Se añade el nombre y el precio a cajaTexto */
    cajaTexto.append(nombre, precio);

    /* Botón de añadir */
    const boton = document.createElement("button");
    boton.className = "boton_añadir";
    boton.type = "button";
    boton.textContent = "Añadir al carrito";
    boton.addEventListener("click", () => {
        const agregado = agregarAlCarrito(producto);
        avisarEnBoton(boton, agregado ? "Añadido ✓" : "Máximo alcanzado");
    });

    /* Se añaden cada uno de los elementos dentro de la tarjeta */
    tarjeta.append(imagen, cajaTexto, boton);
    return tarjeta;
}

/* Mensaje que se muestra cuando ningún producto cumple los filtros */
function crearMensajeVacio(){
    const caja = document.createElement("div");
    caja.className = "sin_resultados";

    const texto = document.createElement("p");
    texto.textContent = "No encontramos productos con esos filtros.";

    const boton = document.createElement("button");
    boton.className = "boton_limpiar";
    boton.type = "button";
    boton.textContent = "Limpiar filtros";
    boton.addEventListener("click", limpiarFiltros);

    caja.append(texto, boton);
    return caja;
}

/*
======================
== Filtrado y orden ==
======================
*/

function obtenerProductosVisibles(){
    const terminos = normalizar(estado.busqueda).split(/\s+/).filter(Boolean);
    const rangos = [...estado.rangos].map(rango => rango.split("-").map(Number));

    const lista = productos.filter(producto => {

        // 1. Categoría
        if (estado.categoria !== "todos" && producto.categoria !== estado.categoria){
            return false;
        }

        // 2. Precio: basta con cumplir UNO de los rangos marcados
        if (rangos.length > 0 && !rangos.some(([min, max]) => producto.precio >= min && producto.precio <= max)){
            return false;
        }

        // 3. Búsqueda: deben aparecer TODAS las palabras escritas
        const textoProducto = normalizar(`${producto.nombre} ${producto.categoria}`);
        return terminos.every(termino => textoProducto.includes(termino));
    });

    // 4. Orden (el orden predeterminado es el de la lista original)
    if (estado.orden === "2") lista.sort((a, b) => b.precio - a.precio);
    if (estado.orden === "3") lista.sort((a, b) => a.precio - b.precio);

    return lista;
}

/*
==================================
== Actualización de la pantalla ==
==================================
*/

// Hay dos copias de los filtros (escritorio y móvil): esto las mantiene iguales
function sincronizarControles(){
    document.querySelectorAll("[data-categoria]").forEach(enlace => {
        const activo = enlace.dataset.categoria === estado.categoria;
        enlace.classList.toggle("activo", activo);
        if (activo){
            enlace.setAttribute("aria-current", "true");
        } else {
            enlace.removeAttribute("aria-current");
        }
    });

    document.querySelectorAll("input[data-rango]").forEach(casilla => {
        casilla.checked = estado.rangos.has(casilla.dataset.rango);
    });

    selectorOrden.value = estado.orden;
}

function mostrarProductos(){
    const lista = obtenerProductosVisibles();

    if (lista.length > 0){
        contenedor.replaceChildren(...lista.map(crearTarjeta));
    } else {
        contenedor.replaceChildren(crearMensajeVacio());
    }

    textoResultados.textContent = `Mostrando ${lista.length} resultado${lista.length === 1 ? "" : "s"}`;
    sincronizarControles();
}

function limpiarFiltros(){
    estado.categoria = "todos";
    estado.rangos.clear();
    estado.orden = "1";
    estado.busqueda = "";
    campoBusqueda.value = "";
    mostrarProductos();
}

/*
=============
== Eventos ==                        
=============
*/

// Categorías (escritorio y móvil)
document.addEventListener("click", (e) => {
    const enlace = e.target.closest("[data-categoria]");
    if (!enlace) return;

    e.preventDefault();
    estado.categoria = enlace.dataset.categoria;
    mostrarProductos();
});

// Rangos de precio (escritorio y móvil)
document.addEventListener("change", (e) => {
    const casilla = e.target.closest("input[data-rango]");
    if (!casilla) return;

    if (casilla.checked){
        estado.rangos.add(casilla.dataset.rango);
    } else {
        estado.rangos.delete(casilla.dataset.rango);
    }
    mostrarProductos();
});

// Orden
selectorOrden.addEventListener("change", () => {
    estado.orden = selectorOrden.value;
    mostrarProductos();
});

// Buscador del header: filtra mientras se escribe y al pulsar "Buscar"
campoBusqueda.addEventListener("input", () => {
    estado.busqueda = campoBusqueda.value;
    mostrarProductos();
});

formBuscador.addEventListener("submit", (e) => {
    e.preventDefault();
    estado.busqueda = campoBusqueda.value;
    mostrarProductos();
});

// Los formularios de filtros no se envían a ningún lado
document.querySelectorAll(".seccion_filtros1, .seccion_filtros2").forEach(formulario => {
    formulario.addEventListener("submit", (e) => e.preventDefault());
});

/*
====================
== Carga inicial  ==
====================
Otras páginas pueden enviar al usuario ya filtrado, por ejemplo:
    productos.html?q=proteina
    productos.html?categoria=accesorios
*/

function leerParametrosURL(){
    const parametros = new URLSearchParams(window.location.search);

    const busqueda = parametros.get("q");
    if (busqueda){
        estado.busqueda = busqueda;
        campoBusqueda.value = busqueda;
    }

    const categoria = normalizar(parametros.get("categoria") || "");
    const categoriasValidas = [...document.querySelectorAll("[data-categoria]")].map(enlace => enlace.dataset.categoria);
    if (categoriasValidas.includes(categoria)){
        estado.categoria = categoria;
    }
}

leerParametrosURL();
mostrarProductos();
