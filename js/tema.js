/* Biblioteca Beatriz - cambio de tema claro / oscuro
   Recuerda la elección en el navegador y respeta la preferencia del sistema. */
(function () {
  var CLAVE = "bb-tema";
  var html = document.documentElement;

  function leerGuardado() {
    try { return localStorage.getItem(CLAVE); } catch (e) { return null; }
  }
  function guardar(valor) {
    try { localStorage.setItem(CLAVE, valor); } catch (e) { /* sin almacenamiento */ }
  }

  function aplicar(tema) {
    html.setAttribute("data-bs-theme", tema);
    var boton = document.getElementById("btn-tema");
    if (boton) {
      var oscuro = tema === "dark";
      boton.setAttribute("aria-pressed", String(oscuro));
      boton.textContent = oscuro ? "Modo claro" : "Modo oscuro";
    }
  }

  // Tema inicial: lo guardado, o la preferencia del sistema
  var inicial = leerGuardado();
  if (inicial !== "dark" && inicial !== "light") {
    inicial = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark" : "light";
  }
  aplicar(inicial);

  document.addEventListener("DOMContentLoaded", function () {
    aplicar(html.getAttribute("data-bs-theme"));
    var boton = document.getElementById("btn-tema");
    if (!boton) return;
    boton.addEventListener("click", function () {
      var nuevo = html.getAttribute("data-bs-theme") === "dark" ? "light" : "dark";
      aplicar(nuevo);
      guardar(nuevo);
    });
  });
})();
