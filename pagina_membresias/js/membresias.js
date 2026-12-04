// Datos de cada plan (precio promocional de los primeros 2 meses: S/ 19,90)
const PLANES = {
    Start: { nombre: 'Plan Start', despues: 'S/ 49,90/mes',  fidelidad: 'Sin fidelidad' },
    Fit:   { nombre: 'Plan Fit',   despues: 'S/ 89,90/mes',  fidelidad: '12 meses de fidelidad' },
    VIP:   { nombre: 'Plan VIP',   despues: 'S/ 129,90/mes', fidelidad: '12 meses de fidelidad' }
};
const PRECIO_PROMO = 19.90;

const botonesPlan = document.querySelectorAll('.plan-boton');

function agregarMembresia(clave) {
    const plan = PLANES[clave];
    // Solo una membresía a la vez: reemplaza la anterior
    const carrito = leerCarrito().filter(i => i.tipo !== 'membresia');
    carrito.push({
        id: 'membresia-' + clave,
        tipo: 'membresia',
        plan: clave,
        nombre: 'Membresía ' + plan.nombre,
        icono: '🏋️',
        precio: PRECIO_PROMO,
        detalles: [
            'S/ 19,90 mensual por 2 meses',
            'Después ' + plan.despues,
            plan.fidelidad
        ],
        cantidad: 1,
        max: 1
    });
    guardarCarrito(carrito);
}

// Marca el plan que ya está en el carrito
function marcarPlanEnCarrito() {
    const actual = leerCarrito().find(i => i.tipo === 'membresia');
    botonesPlan.forEach(b => {
        b.textContent = (actual && actual.plan === b.dataset.plan) ? 'En tu carrito ✓' : '¡Inscríbete ya!';
    });
}

botonesPlan.forEach(boton => {
    boton.addEventListener('click', () => {
        agregarMembresia(boton.dataset.plan);
        window.location.href = '../pagina_carrito/carrito.html';
    });
});

marcarPlanEnCarrito();
