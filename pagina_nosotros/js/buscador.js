const input = document.getElementById('buscador1');
const boton = document.getElementById('buscador2');

const paginas = [
    { palabras: ['suplementos', 'suplemento'], pagina: 'suplementos.html' },
    { palabras: ['accesorios', 'accesorio'], pagina: 'accesorios.html' }
];

function normalizar(texto) {
    return texto
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim();
}

function buscar() {
    const busqueda = normalizar(input.value);

    for (const item of paginas) {
        for (const palabra of item.palabras) {
            if (busqueda === normalizar(palabra)) {
                window.location.href = item.pagina;
                return;
            }
        }
    }

    alert('No se encontró ninguna página para "' + input.value + '"');
}

boton.addEventListener('click', buscar);

input.addEventListener('keydown', function (evento) {
    if (evento.key === 'Enter') buscar();
});