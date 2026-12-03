// =====================================================================
// DemoBank - lógica del sitio (INTENCIONALMENTE VULNERABLE)
// Cada bloque marcado con "VULNERABLE" es un hallazgo para la demo.
// =====================================================================

// ---------- 1. Login validado en el navegador ----------
// VULNERABLE: credenciales en el código y validación solo del lado cliente
document.getElementById("loginForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var u = document.getElementById("usuario").value;
  var p = document.getElementById("clave").value;

  if (u === CONFIG.adminUser && p === CONFIG.adminPassword) {
    // VULNERABLE: token predecible guardado en localStorage
    var token = "tok_" + Math.random().toString(36).substring(2);
    localStorage.setItem("authToken", token);
    localStorage.setItem("password", p);
    document.cookie = "session=" + token + "; path=/";   // sin Secure/HttpOnly/SameSite
    document.getElementById("loginMsg").innerHTML = "Bienvenido <b>" + u + "</b>";
  } else {
    // VULNERABLE: XSS reflejado (el usuario se inserta como HTML)
    document.getElementById("loginMsg").innerHTML = "Usuario " + u + " o clave incorrecta";
  }
  if (CONFIG.debug) { console.log("Login intento:", u, p); }  // VULNERABLE: registra contraseñas
});

// ---------- 2. Buscador con XSS basado en DOM ----------
function buscar(termino) {
  // VULNERABLE: innerHTML con datos del usuario
  document.getElementById("resultado").innerHTML =
    "Resultados para: " + termino + "<br>No se encontraron transacciones.";
}

document.getElementById("btnBuscar").addEventListener("click", function () {
  buscar(document.getElementById("busqueda").value);
});

// VULNERABLE: XSS por la URL (?q=... o #...)
var params = new URLSearchParams(window.location.search);
if (params.get("q")) {
  buscar(params.get("q"));
}
if (window.location.hash) {
  document.write("<p>Sección: " + decodeURIComponent(window.location.hash.substring(1)) + "</p>");
}

// ---------- 3. Calculadora con eval() ----------
document.getElementById("btnCalcular").addEventListener("click", function () {
  var formula = document.getElementById("formula").value;
  // VULNERABLE: ejecución de código arbitrario con eval
  var r = eval(formula);
  document.getElementById("calcResultado").innerText = "Resultado: " + r;
});

// ---------- 4. Comentarios sin sanitizar (XSS almacenado) ----------
function mostrarComentarios() {
  var lista = JSON.parse(localStorage.getItem("comentarios") || "[]");
  var html = "";
  lista.forEach(function (c) {
    html += "<div class='comentario'>" + c + "</div>";
  });
  // VULNERABLE: jQuery .html() con contenido no confiable
  $("#listaComentarios").html(html);
}

document.getElementById("btnComentar").addEventListener("click", function () {
  var lista = JSON.parse(localStorage.getItem("comentarios") || "[]");
  lista.push(document.getElementById("comentario").value);
  localStorage.setItem("comentarios", JSON.stringify(lista));
  mostrarComentarios();
});
mostrarComentarios();

// ---------- 5. Redirección abierta ----------
// VULNERABLE: redirige a cualquier URL recibida por parámetro
if (params.get("next")) {
  window.location = params.get("next");
}

// ---------- 6. postMessage sin validar el origen ----------
window.addEventListener("message", function (event) {
  // VULNERABLE: no se valida event.origin
  document.getElementById("resultado").innerHTML = event.data;
});

// ---------- 7. Prototype pollution con lodash desactualizado ----------
var preferencias = JSON.parse(params.get("prefs") || "{}");
_.merge({}, preferencias);   // lodash 4.17.4 es vulnerable (CVE-2019-10744)

// ---------- 8. Llamada a API por HTTP con la clave en la URL ----------
function consultarSaldo() {
  // VULNERABLE: canal sin cifrar y clave expuesta en la URL
  return fetch(CONFIG.apiUrl + "/saldo?api_key=" + CONFIG.stripeSecretKey);
}
