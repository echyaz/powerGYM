const tarjetas = document.querySelectorAll("#calidad, #ubicacion");

const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
            entrada.target.classList.add("visible");
            observador.unobserve(entrada.target);
        }
    });
}, { threshold: 0.2 });

tarjetas.forEach((tarjeta) => {
    tarjeta.classList.add("oculto");
    observador.observe(tarjeta);
});