// =====================================================================
// VULNERABLE: secretos "hardcodeados" en código del lado del cliente.
// TODOS los valores son FALSOS, creados solo para la demostración.
// =====================================================================

var CONFIG = {
  apiUrl: "http://api.demobank-ficticio.example/v1",   // HTTP sin cifrar
  adminUser: "admin",
  adminPassword: "Admin123!",

  // Claves de nube falsas (formato reconocible por escáneres de secretos)
  awsAccessKeyId: "AKIAZ7DEMO4INFORC9XQ",
  awsSecretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYDEMOKEY12345",

  stripeSecretKey: "sk_live_51DemoInforcFakeKey00000000000000000000000000",
  slackWebhook: "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXXXXXXXXXX",
  googleMapsKey: "AIzaSyDemoInforcFakeKey-000000000000000",

  jwtSecret: "secreto-super-seguro-123",
  debug: true
};
