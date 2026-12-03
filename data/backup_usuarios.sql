-- VULNERABLE: respaldo de base de datos publicado en el sitio web.
-- Datos TOTALMENTE FICTICIOS para la demostración de AIKIDO.

CREATE TABLE usuarios (
  id INT PRIMARY KEY,
  usuario VARCHAR(50),
  clave_md5 VARCHAR(32),
  email VARCHAR(100)
);

INSERT INTO usuarios VALUES (1, 'admin',   '0192023a7bbd73250516f069df18b500', 'admin@demobank-ficticio.example');
INSERT INTO usuarios VALUES (2, 'jperez',  '5f4dcc3b5aa765d61d8327deb882cf99', 'jperez@demobank-ficticio.example');
INSERT INTO usuarios VALUES (3, 'mlopez',  'e10adc3949ba59abbe56e057f20f883e', 'mlopez@demobank-ficticio.example');
