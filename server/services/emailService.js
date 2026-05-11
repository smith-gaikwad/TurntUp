const nodemailer = require('nodemailer');

let transporter = null;
let etherealAccount = null;

/**
 * Initialize the email transporter with Ethereal test account.
 */
async function initEmailService() {
  try {
    etherealAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: etherealAccount.smtp.host,
      port: etherealAccount.smtp.port,
      secure: etherealAccount.smtp.secure,
      auth: {
        user: etherealAccount.user,
        pass: etherealAccount.pass
      }
    });
    console.log('📧 Ethereal email account:', etherealAccount.user);
    return transporter;
  } catch (err) {
    console.error('❌ Failed to create email transporter:', err.message);
    return null;
  }
}

/**
 * Send booking confirmation email.
 */
async function sendBookingConfirmation(booking) {
  if (!transporter) {
    console.log('⚠️ Email transporter not initialized, skipping email');
    return null;
  }

  const { customerName, customerEmail, bookingRef, artistName, tourName,
    venue, city, concertDate, concertTime, tierName, quantity, totalAmount } = booking;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #060608; color: #F0F0F0; padding: 30px; border-radius: 12px;">
      <div style="text-align: center; padding-bottom: 20px; border-bottom: 1px solid #252528;">
        <h1 style="color: #F5E642; margin: 0; font-size: 28px; letter-spacing: 4px;">TURNTUP</h1>
        <p style="color: #888; margin: 5px 0 0;">Your ticket is confirmed! 🎉</p>
      </div>
      
      <div style="padding: 20px 0;">
        <h2 style="color: #F5E642; margin: 0 0 5px;">${artistName}</h2>
        <p style="color: #888; margin: 0 0 20px;">${tourName || ''}</p>
        
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; color: #888;">Booking Ref</td>
            <td style="padding: 8px 0; text-align: right; font-family: monospace; color: #F5E642; font-size: 18px;">${bookingRef}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #888;">Date</td>
            <td style="padding: 8px 0; text-align: right;">${concertDate}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #888;">Time</td>
            <td style="padding: 8px 0; text-align: right;">${concertTime}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #888;">Venue</td>
            <td style="padding: 8px 0; text-align: right;">${venue}, ${city}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #888;">Section</td>
            <td style="padding: 8px 0; text-align: right;">${tierName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #888;">Tickets</td>
            <td style="padding: 8px 0; text-align: right;">${quantity}</td>
          </tr>
          <tr style="border-top: 1px solid #252528;">
            <td style="padding: 12px 0; color: #F0F0F0; font-weight: bold;">Total Paid</td>
            <td style="padding: 12px 0; text-align: right; color: #F5E642; font-size: 20px; font-weight: bold;">₹${Number(totalAmount).toLocaleString('en-IN')}</td>
          </tr>
        </table>
      </div>

      <div style="background: #0e0e10; padding: 15px; border-radius: 8px; text-align: center; margin-top: 10px;">
        <p style="color: #888; margin: 0; font-size: 12px;">This is your entry pass. Present this email at the venue.</p>
        <p style="color: #888; margin: 5px 0 0; font-size: 12px;">Booked by: ${customerName} (${customerEmail})</p>
      </div>

      <div style="text-align: center; padding-top: 20px;">
        <p style="color: #555; font-size: 11px; margin: 0;">© 2025 TurntUp. All rights reserved.</p>
      </div>
    </div>
  `;

  try {
    const info = await transporter.sendMail({
      from: '"TurntUp Tickets" <noreply@turntup.in>',
      to: customerEmail,
      subject: `🎫 Booking Confirmed — ${artistName} | ${bookingRef}`,
      html
    });

    const previewUrl = nodemailer.getTestMessageUrl(info);
    console.log('📧 Email sent! Preview:', previewUrl);
    return previewUrl;
  } catch (err) {
    console.error('❌ Failed to send email:', err.message);
    return null;
  }
}

module.exports = { initEmailService, sendBookingConfirmation };
