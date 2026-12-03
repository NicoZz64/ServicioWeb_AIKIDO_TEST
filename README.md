# DemoBank Vulnerable — Ambiente demo AIKIDO (INFORC ECUADOR)

> ⚠️ **Aplicación INTENCIONALMENTE VULNERABLE.** Solo para demostraciones de AIKIDO.
> Todos los usuarios, claves y secretos son **falsos**. No reutilizar este código en producción.

## Estructura

| Archivo | Para qué sirve en la demo |
|---|---|
| `index.html`, `css/`, `js/` | Sitio web que se publica en GitHub Pages |
| `js/config.js` | Secretos falsos "hardcodeados" (detección de secretos) |
| `js/app.js` | XSS, `eval`, redirección abierta, tokens inseguros (SAST) |
| `data/config.json`, `data/backup_usuarios.sql` | Archivos sensibles expuestos en la web (escaneo del sitio publicado) |
| `server/server.js` | Backend Node/Express con SQLi, inyección de comandos, path traversal, SSRF (SAST). **GitHub Pages no lo ejecuta** |
| `package.json` + `package-lock.json` | Dependencias con CVE conocidos (SCA) |
| `Dockerfile` | Imagen obsoleta y secretos en variables (IaC / contenedores) |
| `.nojekyll` | Indica a GitHub Pages que publique los archivos tal cual |

## Qué debería detectar AIKIDO

**Extensión de VS Code (código):**
- Secretos: claves AWS, Stripe, Slack, Google, contraseñas y secreto JWT.
- SAST: XSS (`innerHTML`, `document.write`, `$.html()`), `eval`, inyección SQL, inyección de comandos, path traversal, deserialización insegura, redirección abierta, MD5, JWT sin algoritmo.
- Dependencias vulnerables: lodash, express, handlebars, axios, jsonwebtoken, minimist, moment, node-serialize, jquery.
- Dockerfile con imagen `node:10` sin soporte.

**Escaneo del sitio publicado (DAST / pentest):**
- Librerías JavaScript desactualizadas cargadas desde CDN (jQuery 1.8.3, lodash 4.17.4, AngularJS 1.5.0).
- Cabeceras de seguridad ausentes (CSP, X-Frame-Options, etc.).
- XSS basado en DOM por URL: `?q=<img src=x onerror=alert(1)>`
- Redirección abierta: `?next=https://example.com`
- Archivos sensibles expuestos: `/data/config.json`, `/data/backup_usuarios.sql`.

## Publicar en GitHub Pages (desde VS Code)

1. Abrir esta carpeta en VS Code: **Archivo → Abrir carpeta…**
2. Ir al icono **Control de código fuente** (barra izquierda) → **Publicar en GitHub**.
3. Iniciar sesión en GitHub si lo pide y elegir **repositorio público**.
4. En GitHub, abrir el repositorio → **Settings → Pages** → Source: *Deploy from a branch* → Branch: `main` / `/ (root)` → **Save**.
5. Esperar 1–2 minutos. La URL será `https://<usuario>.github.io/<repositorio>/`.

Para subir cambios después: en **Control de código fuente**, escribir un mensaje, pulsar **Confirmar (Commit)** y luego **Sincronizar cambios**.

> Si GitHub bloquea el envío por "secret detected", es porque detectó los secretos falsos. Use el enlace que muestra GitHub para permitirlos (son ficticios).
