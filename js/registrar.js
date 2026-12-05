/* Biblioteca Beatriz - vista "Registrar libro"
   Valida el formulario con mensajes claros y guarda el libro. */
(function () {
  var form = document.getElementById("form-libro");
  var resumen = document.getElementById("resumen-errores");
  var exito = document.getElementById("mensaje-exito");
  var inputPortada = document.getElementById("portada");
  var vista = document.getElementById("vista-previa");
  var inputFecha = document.getElementById("fecha");
  var portadaDatos = ""; // imagen reducida en base64

  // La fecha no puede ser futura
  function hoy() {
    var d = new Date();
    var mes = String(d.getMonth() + 1).padStart(2, "0");
    var dia = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + mes + "-" + dia;
  }
  inputFecha.max = hoy();

  /* ---------- Mensajes de error ---------- */
  var reglas = [
    { id: "titulo", etiqueta: "Título",
      validar: function (v) { return v.trim() === "" ? "Escribe el título del libro." : ""; } },
    { id: "autor", etiqueta: "Autor",
      validar: function (v) { return v.trim() === "" ? "Escribe el nombre del autor o autora." : ""; } },
    { id: "fecha", etiqueta: "Fecha",
      validar: function (v) {
        if (v === "") return "Elige la fecha en que terminaste el libro.";
        if (v > hoy()) return "La fecha no puede ser posterior a hoy.";
        return "";
      } },
    { id: "puntaje", etiqueta: "Puntaje",
      validar: function (v) { return v === "" ? "Elige un puntaje del 1 al 5." : ""; } }
  ];

  function mostrarError(campo, mensaje) {
    var caja = document.getElementById("error-" + campo.id);
    caja.textContent = mensaje;
    campo.classList.add("is-invalid");
    campo.classList.remove("is-valid");
    campo.setAttribute("aria-invalid", "true");
  }
  function limpiarError(campo) {
    var caja = document.getElementById("error-" + campo.id);
    if (caja) caja.textContent = "";
    campo.classList.remove("is-invalid");
    campo.removeAttribute("aria-invalid");
  }

  function validarCampo(regla) {
    var campo = document.getElementById(regla.id);
    var mensaje = regla.validar(campo.value);
    if (mensaje) { mostrarError(campo, mensaje); return mensaje; }
    limpiarError(campo);
    campo.classList.add("is-valid");
    return "";
  }

  // Validar al salir de cada campo y limpiar mientras se corrige
  reglas.forEach(function (regla) {
    var campo = document.getElementById(regla.id);
    campo.addEventListener("blur", function () { validarCampo(regla); });
    campo.addEventListener("input", function () {
      if (campo.classList.contains("is-invalid")) validarCampo(regla);
    });
  });

  /* ---------- Portada: validar y reducir tamaño ---------- */
  inputPortada.addEventListener("change", function () {
    limpiarError(inputPortada);
    portadaDatos = "";
    vista.classList.add("d-none");
    var archivo = inputPortada.files[0];
    if (!archivo) return;

    var tiposOk = ["image/jpeg", "image/png", "image/webp"];
    if (tiposOk.indexOf(archivo.type) === -1) {
      mostrarError(inputPortada, "El archivo debe ser una imagen JPG, PNG o WEBP.");
      inputPortada.value = "";
      return;
    }
    if (archivo.size > 5 * 1024 * 1024) {
      mostrarError(inputPortada, "La imagen pesa más de 5 MB. Elige una más liviana.");
      inputPortada.value = "";
      return;
    }

    var lector = new FileReader();
    lector.onload = function () {
      var img = new Image();
      img.onload = function () {
        var ancho = Math.min(300, img.width);
        var alto = Math.round(img.height * (ancho / img.width));
        var lienzo = document.createElement("canvas");
        lienzo.width = ancho;
        lienzo.height = alto;
        lienzo.getContext("2d").drawImage(img, 0, 0, ancho, alto);
        portadaDatos = lienzo.toDataURL("image/jpeg", 0.8);
        vista.src = portadaDatos;
        vista.alt = "Vista previa de la portada elegida";
        vista.classList.remove("d-none");
      };
      img.onerror = function () {
        mostrarError(inputPortada, "No se pudo leer la imagen. Prueba con otra.");
        inputPortada.value = "";
      };
      img.src = lector.result;
    };
    lector.readAsDataURL(archivo);
  });

  /* ---------- Envío ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    exito.classList.add("d-none");

    var errores = [];
    reglas.forEach(function (regla) {
      var mensaje = validarCampo(regla);
      if (mensaje) errores.push({ id: regla.id, texto: mensaje });
    });
    if (inputPortada.classList.contains("is-invalid")) {
      errores.push({ id: "portada", texto: document.getElementById("error-portada").textContent });
    }

    if (errores.length > 0) {
      // Resumen con enlaces a cada campo con error (WCAG 3.3.1)
      resumen.innerHTML = "";
      var titulo = document.createElement("strong");
      titulo.textContent = errores.length === 1
        ? "Hay 1 error que corregir:"
        : "Hay " + errores.length + " errores que corregir:";
      var lista = document.createElement("ul");
      lista.className = "mb-0 mt-2";
      errores.forEach(function (err) {
        var li = document.createElement("li");
        var a = document.createElement("a");
        a.href = "#" + err.id;
        a.textContent = err.texto;
        a.addEventListener("click", function (ev) {
          ev.preventDefault();
          document.getElementById(err.id).focus();
        });
        li.appendChild(a);
        lista.appendChild(li);
      });
      resumen.appendChild(titulo);
      resumen.appendChild(lista);
      resumen.classList.remove("d-none");
      resumen.focus();
      return;
    }

    resumen.classList.add("d-none");

    var frases = document.getElementById("frases").value
      .split("\n")
      .map(function (f) { return f.trim(); })
      .filter(function (f) { return f !== ""; });

    var libro = {
      titulo: document.getElementById("titulo").value.trim(),
      autor: document.getElementById("autor").value.trim(),
      fecha: inputFecha.value,
      puntaje: Number(document.getElementById("puntaje").value),
      app: document.getElementById("app").value.trim(),
      portada: portadaDatos,
      frases: frases,
      favorito: document.getElementById("favorito").checked
    };

    if (BB.agregar(libro)) {
      exito.textContent = "Libro guardado: " + libro.titulo + ". Ya puedes verlo en Mi biblioteca.";
      exito.classList.remove("d-none");
      form.reset();
      vista.classList.add("d-none");
      portadaDatos = "";
      form.querySelectorAll(".is-valid, .is-invalid").forEach(function (c) {
        c.classList.remove("is-valid", "is-invalid");
        c.removeAttribute("aria-invalid");
      });
      exito.focus();
    } else {
      resumen.textContent = "No se pudo guardar el libro porque el navegador no tiene espacio. Prueba sin portada o con una imagen más pequeña.";
      resumen.classList.remove("d-none");
      resumen.focus();
    }
  });

  // Al limpiar, también se borran los mensajes
  form.addEventListener("reset", function () {
    resumen.classList.add("d-none");
    exito.classList.add("d-none");
    vista.classList.add("d-none");
    portadaDatos = "";
    form.querySelectorAll(".is-valid, .is-invalid").forEach(function (c) {
      c.classList.remove("is-valid", "is-invalid");
      c.removeAttribute("aria-invalid");
    });
    form.querySelectorAll(".invalid-feedback").forEach(function (c) { c.textContent = ""; });
  });
})();
