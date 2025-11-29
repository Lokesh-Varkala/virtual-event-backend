const nodemailer = require('nodemailer');

let transporter = null;
function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  if (!host) {
    // Fallback: fake transporter that logs to console (useful in dev)
    transporter = {
      sendMail: async (opts) => {
        console.log('EMAIL SEND (mock):', opts);
        return { accepted: [opts.to] };
      }
    };
    return transporter;
  }

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  return transporter;
}

async function sendRegistrationEmail({ to, subject, text, html }) {
  const trans = getTransporter();
  const from = process.env.FROM_EMAIL || 'no-reply@example.com';
  return trans.sendMail({ from, to, subject, text, html });
}

module.exports = { sendRegistrationEmail, getTransporter };
