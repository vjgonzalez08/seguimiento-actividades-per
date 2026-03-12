// backend/src/utils/mailer.js
const nodemailer = require('nodemailer');

const {
  MAIL_ENABLED = 'false',
  SMTP_HOST = 'smtp.gmail.com',
  SMTP_PORT = 587,
  SMTP_USER,
  SMTP_PASS,
} = process.env;

const isMailEnabled = String(MAIL_ENABLED).toLowerCase() === 'true';

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: Number(SMTP_PORT),
      secure: Number(SMTP_PORT) === 465, // si algún día usas 465
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },

      // (Opcional, pero recomendado) cuando MAIL_ENABLED=true
      // reduce el tiempo colgado si hay problemas de red
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 8000,
    });
  }
  return transporter;
}

async function sendEmail({ to, subject, html, cc }) {
  // ✅ NO-OP si está deshabilitado
  if (!isMailEnabled) {
    console.log('[MAIL] MAIL_ENABLED=false -> envío omitido', { to, subject });
    return { skipped: true };
  }

  const t = getTransporter();

  const opts = {
    from: `"Seguimiento Actividades" <${SMTP_USER}>`,
    to: Array.isArray(to) ? to.join(',') : to,
    subject,
    html,
  };

  if (cc && cc.length) {
    opts.cc = Array.isArray(cc) ? cc.join(',') : cc;
  }

  return t.sendMail(opts);
}

module.exports = { sendEmail };