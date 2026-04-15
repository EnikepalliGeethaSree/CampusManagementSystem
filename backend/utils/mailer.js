const nodemailer = require("nodemailer");

// Read at call time (after dotenv has loaded)
const getFrom = () => process.env.EMAIL_FROM || '"Campus Manager" <noreply@campus.mgr>';
let transporter;

async function initMailer() {
  if (!transporter) {
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      transporter = nodemailer.createTransport({
        host: "smtp-relay.brevo.com", // Brevo SMTP
        port: 587,
        secure: false, // TLS
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS,
        },
      });
    } else {
      console.log("No EMAIL_USER and EMAIL_PASS provided, creating Ethereal test account...");
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: testAccount.smtp.host,
        port: testAccount.smtp.port,
        secure: testAccount.smtp.secure,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }
    await transporter.verify();
  }
  return transporter;
}

const sendApprovalEmail = async (userEmail, firstName, userName) => {
  try {
    const mailer = await initMailer();
    const mailOptions = {
      from: getFrom(),
      to: userEmail,
      subject: "Account Approved - Campus Manager",
      text: `Hello ${firstName},\n\nYour account has been approved by the admin.\nYour assigned username is: ${userName}\n\nYou can now log in to the portal using your email and password.\n\nBest regards,\nCampus Management Team`,
    };

    const info = await mailer.sendMail(mailOptions);
    console.log(`Approval email sent to ${userEmail}`);
    if (!process.env.EMAIL_USER) {
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.warn("Email sending failed.");
    console.error(error);
  }
};

const sendRejectionEmail = async (userEmail, firstName) => {
  try {
    const mailer = await initMailer();
    const mailOptions = {
      from: getFrom(),
      to: userEmail,
      subject: "Registration Application Update - Campus Manager",
      text: `Hello ${firstName},\n\nWe regret to inform you that your registration application for the Campus Management portal has been rejected by the administrator.\n\nIf you believe this was a mistake, please contact the campus office.\n\nBest regards,\nCampus Management Team`,
    };

    const info = await mailer.sendMail(mailOptions);
    console.log(`Rejection email sent to ${userEmail}`);
    if (!process.env.EMAIL_USER) {
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.warn("Email sending failed.");
    console.error(error);
  }
};

const sendRegistrationReceivedEmail = async (userEmail, firstName, role) => {
  try {
    const mailer = await initMailer();
    const mailOptions = {
      from: getFrom(),
      to: userEmail,
      subject: "Registration Received - Campus Manager",
      text: `Hello ${firstName},\n\nThank you for registering for the Campus Management portal as ${role}.\n\nYour application has been received and is currently pending review by the administrator. Once approved, you will receive another email with your generated username and login instructions.\n\nBest regards,\nCampus Management Team`,
    };

    const info = await mailer.sendMail(mailOptions);
    console.log(`Registration confirmation email sent to ${userEmail}`);
    if (!process.env.EMAIL_USER) {
      console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }
  } catch (error) {
    console.warn("Email sending failed.");
    console.error(error);
  }
};

const sendOTPEmail = async (userEmail, otp) => {
  try {
    const mailer = await initMailer();
    const mailOptions = {
      from: getFrom(),
      to: userEmail,
      subject: "Password Reset OTP - Campus Manager",
      text: `Hello,\n\nYou have requested to reset your password. Your One-Time Password (OTP) is:\n\n${otp}\n\nThis OTP is valid for 10 minutes. If you did not request this, please ignore this email.\n\nBest regards,\nCampus Management Team`,
    };

    const info = await mailer.sendMail(mailOptions);
    console.log(`âœ… OTP email sent to ${userEmail} | MessageId: ${info.messageId}`);
    if (!process.env.EMAIL_USER) {
      console.log("ðŸ“¬ Ethereal Preview URL:", nodemailer.getTestMessageUrl(info));
    } else {
      console.log("ðŸ“¨ Sent via Brevo SMTP. Check https://app.brevo.com â†’ Transactional â†’ Email â†’ Logs");
    }
  } catch (error) {
    console.warn("OTP Email sending failed.");
    console.error(error);
  }
};

module.exports = { sendApprovalEmail, sendRejectionEmail, sendRegistrationReceivedEmail, sendOTPEmail };

