/* Biblioteca Beatriz - vista "Mi biblioteca"
   Muestra tarjetas de libros, filtro de favoritos y ranking de frases. */
(function () {
  var lista = document.getElementById("lista-libros");
  var contador = document.getElementById("contador");
  var vacio = document.getElementById("vacio");
  var btnTodos = document.getElementById("filtro-todos");
  var btnFav = document.getElementById("filtro-favoritos");
  var listaFrases = document.getElementById("lista-frases");
  var sinFrases = document.getElementById("sin-frases");
  var soloFavoritos = false;

  function crear(etiqueta, clase, texto) {
    var el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function formatoFecha(iso) {
    var p = iso.split("-");
    var meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
                 "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return Number(p[2]) + " de " + meses[Number(p[1]) - 1] + " de " + p[0];
  }

  /* ---------- Tarjeta de un libro ---------- */
  function tarjeta(libro) {
    var li = crear("li", "col-12 col-sm-6 col-lg-4");
    var art = crear("article", "card h-100");
    art.setAttribute("aria-labelledby", "t-" + libro.id);

    if (libro.portada) {
      var img = crear("img", "card-img-top");
      img.src = libro.portada;
      img.alt = "Portada del libro " + libro.titulo;
      img.style.objectFit = "cover";
      img.style.maxHeight = "320px";
      art.appendChild(img);
    } else {
      var marco = crear("div", "d-flex align-items-center justify-content-center p-4 text-center");
      marco.style.minHeight = "200px";
      marco.style.borderBottom = "1px solid var(--bb-borde)";
      marco.appendChild(crear("span", "", "Sin portada"));
      art.appendChild(marco);
    }

    var cuerpo = crear("div", "card-body d-flex flex-column");
    var h3 = crear("h3", "h5 card-title", libro.titulo);
    h3.id = "t-" + libro.id;
    cuerpo.appendChild(h3);
    cuerpo.appendChild(crear("p", "mb-1", "de " + libro.autor));

    // Estrellas solo decorativas + texto para todos
    var punt = crear("p", "mb-1");
    var est = crear("span", "", "★".repeat(libro.puntaje) + "☆".repeat(5 - libro.puntaje));
    est.setAttribute("aria-hidden", "true");
    est.style.color = "var(--bb-principal)";
    est.style.letterSpacing = "2px";
    punt.appendChild(est);
    punt.appendChild(document.createTextNode(" Puntaje: " + libro.puntaje + " de 5"));
    cuerpo.appendChild(punt);

    cuerpo.appendChild(crear("p", "mb-1 text-secondary", "Leído el " + formatoFecha(libro.fecha)));
    if (libro.app) cuerpo.appendChild(crear("p", "mb-1 text-secondary", "Dónde: " + libro.app));
    if (libro.favorito) cuerpo.appendChild(crear("p", "mb-1 fw-bold", "Libro favorito"));

    var acciones = crear("div", "d-flex flex-wrap gap-2 mt-auto pt-3");

    var bFav = crear("button", "btn btn-outline-primary btn-sm",
      libro.favorito ? "Quitar de favoritos" : "Marcar favorito");
    bFav.type = "button";
    bFav.setAttribute("aria-label",
      (libro.favorito ? "Quitar de favoritos: " : "Marcar como favorito: ") + libro.titulo);
    bFav.addEventListener("click", function () { alternarFavorito(libro.id); });

    var bDel = crear("button", "btn btn-outline-primary btn-sm", "Eliminar");
    bDel.type = "button";
    bDel.setAttribute("aria-label", "Eliminar el libro " + libro.titulo);
    bDel.addEventListener("click", function () { eliminar(libro); });

    acciones.appendChild(bFav);
    acciones.appendChild(bDel);
    cuerpo.appendChild(acciones);
    art.appendChild(cuerpo);
    li.appendChild(art);
    return li;
  }

  /* ---------- Acciones ---------- */
  function alternarFavorito(id) {
    var libros = BB.leer();
    libros.forEach(function (l) { if (l.id === id) l.favorito = !l.favorito; });
    BB.guardarTodos(libros);
    dibujar(id);
  }

  function eliminar(libro) {
    if (!window.confirm("¿Eliminar \"" + libro.titulo + "\" de tu biblioteca?")) return;
    var libros = BB.leer().filter(function (l) { return l.id !== libro.id; });
    BB.guardarTodos(libros);
    dibujar();
    document.getElementById("titulo-libros").setAttribute("tabindex", "-1");
    document.getElementById("titulo-libros").focus();
  }

  /* ---------- Dibujar todo ---------- */
  function dibujar(idParaFoco) {
    var todos = BB.leer().sort(function (a, b) { return b.fecha.localeCompare(a.fecha); });
    var visibles = soloFavoritos ? todos.filter(function (l) { return l.favorito; }) : todos;

    lista.innerHTML = "";
    visibles.forEach(function (l) { lista.appendChild(tarjeta(l)); });

    vacio.classList.toggle("d-none", visibles.length !== 0);
    if (visibles.length === 0 && soloFavoritos && todos.length > 0) {
      vacio.textContent = "Todavía no tienes libros favoritos. Márcalos desde su tarjeta.";
    } else if (visibles.length === 0) {
      vacio.innerHTML = 'Aún no hay libros aquí. <a href="registrar.html">Registra tu primer libro</a>.';
    }
    contador.textContent = visibles.length === 1
      ? "Mostrando 1 libro."
      : "Mostrando " + visibles.length + " libros.";

    // Si se marcó favorito, el foco vuelve al botón de ese libro
    if (idParaFoco) {
      var t = document.getElementById("t-" + idParaFoco);
      if (t) {
        var b = t.closest("article").querySelector("button");
        if (b) b.focus();
      }
    }

    dibujarFrases(todos);
  }

  function dibujarFrases(libros) {
    var frases = [];
    libros.forEach(function (l) {
      (l.frases || []).forEach(function (f) {
        // Quita comillas que la persona ya escribió, para no mostrarlas dobles
        var limpia = f.replace(/^[\s"'“”«»‘’]+|[\s"'“”«»‘’]+$/g, "");
        if (limpia === "") return;
        frases.push({ texto: limpia, titulo: l.titulo, autor: l.autor, puntaje: l.puntaje });
      });
    });
    frases.sort(function (a, b) { return b.puntaje - a.puntaje; });

    listaFrases.innerHTML = "";
    sinFrases.classList.toggle("d-none", frases.length !== 0);
    frases.slice(0, 15).forEach(function (f) {
      var li = crear("li", "mb-3");
      var cita = crear("blockquote", "mb-0");
      cita.appendChild(crear("p", "mb-1", "“" + f.texto + "”"));
      cita.appendChild(crear("footer", "border-0 p-0",
        f.titulo + ", " + f.autor + " (puntaje " + f.puntaje + " de 5)"));
      li.appendChild(cita);
      listaFrases.appendChild(li);
    });
  }

  /* ---------- Filtros ---------- */
  function fijarFiltro(favoritos) {
    soloFavoritos = favoritos;
    btnTodos.setAttribute("aria-pressed", String(!favoritos));
    btnFav.setAttribute("aria-pressed", String(favoritos));
    btnTodos.className = "btn " + (favoritos ? "btn-outline-primary" : "btn-primary");
    btnFav.className = "btn " + (favoritos ? "btn-primary" : "btn-outline-primary");
    dibujar();
  }
  btnTodos.addEventListener("click", function () { fijarFiltro(false); });
  btnFav.addEventListener("click", function () { fijarFiltro(true); });

  dibujar();
})();
