// =====================================================================
// Backend de ejemplo (Node.js + Express) - INTENCIONALMENTE VULNERABLE
// NOTA: GitHub Pages NO ejecuta este archivo. Está aquí para que la
// extensión de AIKIDO en VS Code detecte vulnerabilidades en el código.
// =====================================================================

const express = require("express");
const mysql = require("mysql");
const { execFile } = require("child_process");
const fs = require("fs");
const path = require("path");
const jwt = require("jsonwebtoken");
const serialize = require("node-serialize");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// VULNERABLE: credenciales de base de datos en el código
const db = mysql.createConnection({
  host: "db.demobank-ficticio.example",
  user: "root",
  password: "****2024",
  database: "demobank"
});

// VULNERABLE: secreto JWT hardcodeado
const JWT_SECRET = "secreto-super-seguro-123";

// ---------- Inyección SQL ----------
app.get("/api/usuario", (req, res) => {
  const id = req.query.id;
  const sql = "SELECT * FROM usuarios WHERE id = '" + id + "'";
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).send(err.stack);   // VULNERABLE: expone stack trace
    res.json(rows);
  });
});

app.post("/api/login", (req, res) => {
  const { usuario, clave } = req.body;
  // VULNERABLE: inyección SQL + hash MD5 débil
  const hash = crypto.createHash("md5").update(clave).digest("hex");
  db.query(`SELECT * FROM usuarios WHERE usuario = '${usuario}' AND clave_md5 = '${hash}'`, (err, rows) => {
    if (rows && rows.length) {
      const token = jwt.sign({ usuario }, JWT_SECRET, { algorithm: "none" });
      return res.json({ token });
    }
    res.status(401).send("Credenciales inválidas para " + usuario);   // VULNERABLE: XSS reflejado
  });
});

// ---------- Inyección de comandos ----------
app.get("/api/ping", (req, res) => {
  const host = req.query.host;
  // Solo se aceptan nombres de host / direcciones IP (IPv4/IPv6); no puede iniciar con "-"
  // para evitar la inyección de opciones en el binario ping.
  if (
    typeof host !== "string" ||
    host.length > 255 ||
    !/^[A-Za-z0-9:][A-Za-z0-9.:-]*$/.test(host)
  ) {
    return res.status(400).send("Parámetro 'host' inválido");
  }
  // execFile no invoca una shell: el valor se pasa como argumento literal.
  execFile("ping", ["-c", "2", host], (err, stdout) => {
    const salida = String(stdout || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
    res.send("<pre>" + salida + "</pre>");
  });
});

// ---------- Path traversal ----------
app.get("/api/descargar", (req, res) => {
  const archivo = req.query.archivo;
  res.sendFile(path.join(__dirname, "reportes", archivo));
});

app.get("/api/leer", (req, res) => {
  fs.readFile("./reportes/" + req.query.nombre, "utf8", (err, data) => res.send(data));
});

// ---------- Ejecución de código ----------
app.post("/api/calcular", (req, res) => {
  res.send(String(eval(req.body.formula)));
});

// ---------- Deserialización insegura ----------
app.post("/api/perfil", (req, res) => {
  const perfil = serialize.unserialize(req.body.datos);
  res.json(perfil);
});

// ---------- Redirección abierta ----------
app.get("/redirect", (req, res) => {
  res.redirect(req.query.url);
});

// ---------- SSRF ----------
app.get("/api/proxy", async (req, res) => {
  const axios = require("axios");
  const r = await axios.get(req.query.url);
  res.send(r.data);
});

// ---------- Cookie insegura ----------
app.get("/api/sesion", (req, res) => {
  res.cookie("session", Math.random().toString(), { httpOnly: false, secure: false });
  res.send("ok");
});

app.listen(3000, () => console.log("DemoBank API escuchando en puerto 3000"));
