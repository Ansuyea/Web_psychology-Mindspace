import nodemailer from 'nodemailer';

let transporter = null;

function getTransporter() {
  const host = process.env.SMTP_HOST;
  if (!host || host === 'smtp.example.com') return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  return transporter;
}

/**
 * Kirim email. Tidak pernah melempar error ke pemanggil:
 * jika SMTP belum dikonfigurasi atau gagal, cukup dicatat.
 */
export async function sendMail({ to, subject, text, html }) {
  const tr = getTransporter();
  if (!tr) {
    console.log('[email] SMTP belum dikonfigurasi; email tidak dikirim:', { to, subject });
    return { skipped: true };
  }
  try {
    const info = await tr.sendMail({
      from: process.env.MAIL_FROM || 'MindSpace <noreply@mindspace.id>',
      to,
      subject,
      text,
      html,
    });
    console.log('[email] terkirim:', info.messageId);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error('[email] gagal kirim:', err.message);
    return { sent: false, error: err.message };
  }
}

/**
 * Template email konfirmasi reservasi (tanpa detail asesmen sensitif).
 */
export function buildReservationEmail({ to, psychologistName, date, startTime, endTime, status }) {
  const subject = `Konfirmasi Reservasi MindSpace — ${status}`;
  const text = [
    `Halo,`,
    ``,
    `Reservasi konsultasi Anda dengan status "${status}":`,
    `- Psikolog: ${psychologistName}`,
    `- Tanggal: ${date}`,
    `- Waktu: ${startTime} - ${endTime}`,
    ``,
    `Terima kasih telah mempercayakan kesehatan mental Anda kepada MindSpace.`,
    `Ringkasan ini bukan diagnosis.`,
  ].join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6">
      <h2 style="color:#907c95">MindSpace</h2>
      <p>Halo,</p>
      <p>Reservasi konsultasi Anda dengan status <b>${status}</b>:</p>
      <ul>
        <li><b>Psikolog:</b> ${psychologistName}</li>
        <li><b>Tanggal:</b> ${date}</li>
        <li><b>Waktu:</b> ${startTime} - ${endTime}</li>
      </ul>
      <p style="color:#666">Terima kasih telah mempercayakan kesehatan mental Anda kepada MindSpace.<br>
      Ringkasan ini bukan diagnosis.</p>
    </div>
  `;

  return { to, subject, text, html };
}
