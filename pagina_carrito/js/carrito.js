// ===== Datos (vienen del carrito compartido, ver almacen.js) =====
let productos = leerCarrito();

// ===== Elementos =====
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

// ===== Imágenes (rutas relativas a carrito.html) =====
const IMAGENES_PRODUCTOS = {
    '1': 'img/productos/producto-1.jpg',
    '2': 'img/productos/producto-2.webp',
    '3': 'img/productos/producto-3.webp',
    '4': 'img/productos/producto-4.jpg',
    '5': 'img/productos/producto-5.webp',
    '6': 'img/productos/producto-6.webp'
};
const IMAGENES_MEMBRESIAS = {
    Start: 'img/membresias/start.png',
    Fit:   'img/membresias/fit.png',
    VIP:   'img/membresias/vip.png'
};

// Devuelve la imagen del item; si no hay, usa el emoji guardado
function imagenDe(p) {
    const ruta = p.tipo === 'membresia' ? IMAGENES_MEMBRESIAS[p.plan] : IMAGENES_PRODUCTOS[p.id];
    if (!ruta) return p.icono;
    return `<img src="${ruta}" alt="${p.nombre}">`;
}

// ===== Pintar productos =====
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
            <div class="producto-imagen">${imagenDe(p)}</div>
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

// ===== Calcular resumen =====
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

// ===== Eventos =====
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
