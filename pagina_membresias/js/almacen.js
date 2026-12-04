// Carrito compartido entre membresias.html y carrito.html (localStorage)
// Clave nueva (v2): ignora los productos de ejemplo guardados antes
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

// Globo con la cantidad de items sobre el ícono del carrito
function pintarContadorCarrito() {
    const globo = document.getElementById('carrito-contador');
    if (!globo) return;
    const total = leerCarrito().reduce((t, i) => t + i.cantidad, 0);
    globo.textContent = total;
    globo.hidden = total === 0;
}

document.addEventListener('DOMContentLoaded', pintarContadorCarrito);

// Para agregar un producto desde otra página (ej. productos.html):
// agregarProducto({ id:'p1', nombre:'Gold Standard Whey', icono:'🥤', precio:99.90,
//                   detalles:['Proteína de suero','Sabor: Vainilla'] })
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
