// Envío de correo. Sin SMTP_URL, en desarrollo el mensaje se muestra por la consola.
const config = require('../config');

async function enviar({ para, asunto, texto }) {
  if (config.smtpUrl) {
    const nodemailer = require('nodemailer');
    await nodemailer.createTransport(config.smtpUrl).sendMail({ from: config.correoRemitente, to: para, subject: asunto, text: texto });
  } else if (config.produccion) {
    // El texto no se escribe en los registros: contiene un enlace secreto
    console.error('No se ha enviado el correo: falta configurar SMTP_URL.');
  } else {
    console.log(`\n--- Correo para ${para}: ${asunto} ---\n${texto}\n---\n`);
  }
}

module.exports = { enviar };
