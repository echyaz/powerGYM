/*
====================================================================
  carrito.js — ÚNICO archivo JS del carrito de PowerGym
  --------------------------------------------------------------------
  Se enlaza UNA sola vez en cada página con:
      <script src="js/carrito.js"></script>

  Funciona en las 3 páginas:
    • index.html            → botones "AÑADIR +" y contador del carrito
    • Página_productos.html → botón "Añadir al carrito" de cada tarjeta
    • carrito.html          → lista, cantidades y resumen de la compra

  Los productos se guardan en localStorage (clave powergym_carrito_v2),
  así que el carrito se comparte entre páginas y sobrevive al recargar.
====================================================================
*/

/* ================= Catálogo de productos =================
   Es el MISMO catálogo que usa Script_productos.js.
   Los botones del inicio solo llevan el id (data-id="2") y aquí
   se busca el nombre y precio reales del producto. */
const CATALOGO = [
    { id: 1, nombre: "LAB Nutrition Proteína Hidrolizada",    precio: 149.00, categoria: "suplementos", imagen: "Imágenes/Productos/Producto 2.jpg" },
    { id: 2, nombre: "Proteína Universe Nutrition Whey Pro",  precio: 64.90,  categoria: "suplementos", imagen: "Imágenes/Productos/Producto 4.webp" },
    { id: 3, nombre: "Lifting Straps de algodón W1",          precio: 59.00,  categoria: "accesorios",  imagen: "Imágenes/Productos/Producto 6.webp" },
    { id: 4, nombre: "Cinturón de Cuero para levantamiento",  precio: 149.00, categoria: "accesorios",  imagen: "Imágenes/Productos/Producto 7.jpg" },
    { id: 5, nombre: "Vegan Protein Fit Fun",                 precio: 149.00, categoria: "suplementos", imagen: "Imágenes/Productos/Producto 5.webp" },
    { id: 6, nombre: "Guantes Training Adidas Gym",           precio: 99.90,  categoria: "accesorios",  imagen: "Imágenes/Productos/Producto 8.webp" }
];

/* ================= Carrito compartido (localStorage) ================= */
const CLAVE_CARRITO = 'powergym_carrito_v2';

function leerCarrito() {
    try {
        const guardado = localStorage.getItem(CLAVE_CARRITO);
        if (guardado !== null) return JSON.parse(guardado);
    } catch (e) {}
    return []; // carrito vacío por defecto
}

function guardarCarrito(carrito) {
    try { localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito)); } catch (e) {}
    pintarContadorCarrito();
}

/* Globo con la cantidad de items sobre el ícono del carrito */
function pintarContadorCarrito() {
    const globo = document.getElementById('carrito-contador');
    if (!globo) return;
    const total = leerCarrito().reduce((t, i) => t + i.cantidad, 0);
    globo.textContent = total;
    globo.hidden = total === 0;
}

/* Agrega un producto al carrito (si ya está, suma 1 hasta el máximo) */
function agregarProducto(producto) {
    const carrito = leerCarrito();
    const existente = carrito.find(i => i.id === producto.id);
    if (existente) {
        if (existente.cantidad < existente.max) existente.cantidad++;
    } else {
        carrito.push({ tipo: 'producto', cantidad: 1, max: 5, icono: '🛒', detalles: [], ...producto });
    }
    guardarCarrito(carrito);
}

/* Ícono que se muestra en el carrito según la categoría */
function iconoPorCategoria(categoria) {
    return categoria === 'suplementos' ? '🥤' : '🏋️';
}

/* Agrega un producto del catálogo usando solo su id */
function agregarProductoDelCatalogo(id) {
    const producto = CATALOGO.find(p => p.id === Number(id));
    if (!producto) return;
    agregarProducto({
        id: String(producto.id), // como texto: así lo busca la página del carrito
        nombre: producto.nombre,
        precio: producto.precio,
        icono: iconoPorCategoria(producto.categoria),
        detalles: [producto.categoria === 'suplementos' ? 'Suplementos' : 'Accesorios']
    });
}

/* ============================================================
   Página de productos: botón "Añadir al carrito"
   Script_productos.js trae esta función VACÍA (PENDIENTE).
   Como este archivo se carga DESPUÉS de Script_productos.js,
   esta es la versión que se usa cuando el usuario hace clic.
   ============================================================ */
function agregarAlCarrito(producto) {
    agregarProducto({
        id: String(producto.id),
        nombre: producto.nombre,
        precio: producto.precio,
        icono: iconoPorCategoria(producto.categoria),
        detalles: [producto.categoria === 'suplementos' ? 'Suplementos' : 'Accesorios']
    });
}

/* ============================================================
   Página del carrito (carrito.html): lista, cantidades, resumen
   Solo se ejecuta si existe #carrito-lista en la página.
   ============================================================ */
function iniciarCarrito() {
    let productos = leerCarrito();

    const listaCarrito   = document.getElementById('carrito-lista');
    const seccionEnvio   = document.getElementById('carrito-envio');
    const elCantidad     = document.getElementById('resumen-cantidad');
    const elSubtotal     = document.getElementById('resumen-subtotal');
    const elDescuento    = document.getElementById('resumen-descuento');
    const elEnvio        = document.getElementById('resumen-envio');
    const elTotal        = document.getElementById('resumen-total');
    const botonPagar     = document.getElementById('boton-pagar');
    const opcionesEnvio  = document.querySelectorAll('input[name="envio"]');

    const dinero = n => 'S/' + n.toFixed(2);

    /* ----- Pintar productos ----- */
    function pintarProductos() {
        if (productos.length === 0) {
            listaCarrito.innerHTML =
                '<p class="carrito-vacio">Tu carrito está vacío. <a href="../p%C3%A1gina_productos/P%C3%A1gina%20productos/P%C3%A1gina_productos.html">Ver productos</a></p>';
            return;
        }

        listaCarrito.innerHTML = productos.map(p => {
            const esMembresia = p.tipo === 'membresia';
            const control = esMembresia
                ? `<p class="cantidad-maximo">1 membresía por compra</p>`
                : `<div class="cantidad-control">
                        <button type="button" data-accion="sumar" ${p.cantidad >= p.max ? 'disabled' : ''} aria-label="Aumentar">+</button>
                        <span>${p.cantidad}</span>
                        <button type="button" data-accion="restar" ${p.cantidad <= 1 ? 'disabled' : ''} aria-label="Disminuir">−</button>
                    </div>
                    <p class="cantidad-maximo">Máximo ${p.max} unidades</p>`;

            return `
            <article class="producto" data-id="${p.id}">
                <div class="producto-imagen">${p.icono}</div>
                <div class="producto-info">
                    <h3 class="producto-nombre">${p.nombre}</h3>
                    <ul class="producto-detalles">
                        ${p.detalles.map(d => `<li>-${d}</li>`).join('')}
                    </ul>
                </div>
                <div class="producto-precio">Precio: <span>${dinero(p.precio)}</span></div>
                <div class="producto-cantidad">${control}</div>
                <button type="button" class="producto-eliminar" data-accion="eliminar" aria-label="Eliminar">✕</button>
            </article>`;
        }).join('');
    }

    /* ----- Calcular resumen ----- */
    function pintarResumen() {
        const unidades  = productos.reduce((t, p) => t + p.cantidad, 0);
        const subtotal  = productos.reduce((t, p) => t + p.precio * p.cantidad, 0);
        const descuento = 0;

        // El envío solo aplica si hay productos físicos (las membresías no se envían)
        const hayFisicos = productos.some(p => p.tipo === 'producto');
        seccionEnvio.hidden = !hayFisicos;
        const seleccion = document.querySelector('input[name="envio"]:checked');
        const envio     = hayFisicos && seleccion ? Number(seleccion.value) : 0;
        const total     = subtotal - descuento + envio;

        elCantidad.textContent  = unidades;
        elSubtotal.textContent  = dinero(subtotal);
        elDescuento.textContent = dinero(descuento);
        elEnvio.textContent     = dinero(envio);
        elTotal.textContent     = dinero(total);
        botonPagar.disabled     = productos.length === 0;
    }

    function actualizar() {
        pintarProductos();
        pintarResumen();
        guardarCarrito(productos);
    }

    /* ----- Eventos ----- */
    listaCarrito.addEventListener('click', e => {
        const boton = e.target.closest('button[data-accion]');
        if (!boton) return;

        const id = boton.closest('.producto').dataset.id;
        const producto = productos.find(p => p.id === id);

        switch (boton.dataset.accion) {
            case 'sumar':
                if (producto.cantidad < producto.max) producto.cantidad++;
                break;
            case 'restar':
                if (producto.cantidad > 1) producto.cantidad--;
                break;
            case 'eliminar':
                productos = productos.filter(p => p.id !== id);
                break;
        }
        actualizar();
    });

    opcionesEnvio.forEach(r => r.addEventListener('change', pintarResumen));

    botonPagar.addEventListener('click', () => {
        alert('Total a pagar: ' + elTotal.textContent);
    });

    actualizar();
}

/* ============================================================
   Inicio (index.html): botones "AÑADIR +"
   Cada botón solo necesita: <button class="boton-add-link" data-id="2">
   ============================================================ */
function iniciarInicio() {
    document.querySelectorAll('.boton-add-link').forEach(boton => {
        boton.addEventListener('click', () => {
            agregarProductoDelCatalogo(boton.dataset.id);

            // Feedback visual: el botón confirma que se agregó
            const original = boton.innerHTML;
            boton.innerHTML = '¡AÑADIDO! ✓';
            boton.disabled = true;
            setTimeout(() => {
                boton.innerHTML = original;
                boton.disabled = false;
            }, 1500);
        });
    });
}

/* ================= Arranque ================= */
document.addEventListener('DOMContentLoaded', () => {
    pintarContadorCarrito();
    iniciarInicio();
    if (document.getElementById('carrito-lista')) iniciarCarrito();
});
