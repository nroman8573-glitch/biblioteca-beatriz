/* Biblioteca Beatriz - vista "Estadísticas"
   Calcula libros por mes, por año y totales a partir de los libros guardados. */
(function () {
  var MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio",
               "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

  var libros = BB.leer();
  var vacio = document.getElementById("vacio");
  var datos = document.getElementById("contenido-datos");
  var selectAnio = document.getElementById("anio");

  if (libros.length === 0) {
    vacio.classList.remove("d-none");
    datos.classList.add("d-none");
    return;
  }

  function celda(etiqueta, texto, scope) {
    var c = document.createElement(etiqueta);
    if (scope) c.setAttribute("scope", scope);
    c.textContent = texto;
    return c;
  }

  // Barra visual: es solo decoración, el número está en la celda anterior
  function celdaBarra(valor, maximo) {
    var td = document.createElement("td");
    td.style.width = "50%";
    var fondo = document.createElement("div");
    fondo.className = "barra-fondo";
    fondo.setAttribute("aria-hidden", "true");
    var barra = document.createElement("div");
    barra.className = "barra";
    barra.style.width = (maximo === 0 ? 0 : Math.round((valor / maximo) * 100)) + "%";
    fondo.appendChild(barra);
    td.appendChild(fondo);
    return td;
  }

  /* ---------- Resumen ---------- */
  var anioActual = String(new Date().getFullYear());
  var total = libros.length;
  var esteAnio = libros.filter(function (l) { return l.fecha.slice(0, 4) === anioActual; }).length;
  var suma = libros.reduce(function (acc, l) { return acc + l.puntaje; }, 0);
  var promedio = (suma / total).toFixed(1).replace(".", ",");
  var favoritos = libros.filter(function (l) { return l.favorito; }).length;

  document.getElementById("dato-total").textContent = total;
  document.getElementById("dato-anio").textContent = esteAnio;
  document.getElementById("dato-promedio").textContent = promedio + " de 5";
  document.getElementById("dato-fav").textContent = favoritos;

  /* ---------- Por año ---------- */
  var porAnio = {};
  libros.forEach(function (l) {
    var a = l.fecha.slice(0, 4);
    porAnio[a] = (porAnio[a] || 0) + 1;
  });
  var anios = Object.keys(porAnio).sort(function (a, b) { return b - a; });
  var maxAnio = Math.max.apply(null, anios.map(function (a) { return porAnio[a]; }));

  var tbodyAnios = document.getElementById("tabla-anios");
  anios.forEach(function (a) {
    var tr = document.createElement("tr");
    tr.appendChild(celda("th", a, "row"));
    tr.appendChild(celda("td", porAnio[a]));
    tr.appendChild(celdaBarra(porAnio[a], maxAnio));
    tbodyAnios.appendChild(tr);
  });

  /* ---------- Por mes (según el año elegido) ---------- */
  anios.forEach(function (a) {
    var op = document.createElement("option");
    op.value = a;
    op.textContent = a;
    selectAnio.appendChild(op);
  });
  selectAnio.value = porAnio[anioActual] ? anioActual : anios[0];

  function dibujarMeses() {
    var anio = selectAnio.value;
    var conteo = MESES.map(function () { return 0; });
    libros.forEach(function (l) {
      if (l.fecha.slice(0, 4) === anio) conteo[Number(l.fecha.slice(5, 7)) - 1]++;
    });
    var maximo = Math.max.apply(null, conteo);

    document.getElementById("cap-meses").textContent =
      "Cantidad de libros leídos en cada mes de " + anio;

    var tbody = document.getElementById("tabla-meses");
    tbody.innerHTML = "";
    MESES.forEach(function (mes, i) {
      var tr = document.createElement("tr");
      tr.appendChild(celda("th", mes, "row"));
      tr.appendChild(celda("td", conteo[i]));
      tr.appendChild(celdaBarra(conteo[i], maximo));
      tbody.appendChild(tr);
    });
  }
  selectAnio.addEventListener("change", dibujarMeses);
  dibujarMeses();
})();
