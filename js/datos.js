/* Biblioteca Beatriz - datos
   Guarda los libros en el navegador (localStorage). Lo usan las 3 vistas. */
var BB = (function () {
  var CLAVE = "bb-libros";

  function leer() {
    try {
      var texto = localStorage.getItem(CLAVE);
      return texto ? JSON.parse(texto) : [];
    } catch (e) {
      return [];
    }
  }

  function guardarTodos(lista) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lista));
      return true;
    } catch (e) {
      return false; // sin espacio o sin permiso
    }
  }

  function agregar(libro) {
    var lista = leer();
    libro.id = Date.now().toString(36);
    lista.push(libro);
    return guardarTodos(lista);
  }

  return { leer: leer, agregar: agregar, guardarTodos: guardarTodos };
})();
