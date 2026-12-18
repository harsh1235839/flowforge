import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config(); // Load environment variables (local dev)

// Env vars (Brevo SMTP: Brevo dashboard -> SMTP & API -> SMTP tab):
//   BREVO_SMTP_HOST      smtp-relay.brevo.com
//   BREVO_SMTP_PORT      587 (or 465 for SSL)
//   BREVO_SMTP_USER      SMTP login shown in Brevo (e.g. xxxx@smtp-brevo.com)
//   BREVO_SMTP_PASSWORD  SMTP key generated in Brevo
//   EMAIL_FROM           a sender address verified in Brevo
//   EMAIL_FROM_NAME      display name (default "FlowForge")
const port = Number(process.env.BREVO_SMTP_PORT) || 587;

const transporter = nodemailer.createTransport({
    host: process.env.BREVO_SMTP_HOST || "smtp-relay.brevo.com",
    port,
    secure: port === 465,
    auth: {
        user: process.env.BREVO_SMTP_USER,
        pass: process.env.BREVO_SMTP_PASSWORD,
    },
});

const escapeHtml = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function sendEmail(to: string, body: string) {
    const fromAddress = process.env.EMAIL_FROM;
    if (!fromAddress) {
        throw new Error("EMAIL_FROM is not set: use a sender address verified in Brevo");
    }
    try {
        const info = await transporter.sendMail({
            from: `"${process.env.EMAIL_FROM_NAME || "FlowForge"}" <${fromAddress}>`,
            to,
            subject: process.env.EMAIL_SUBJECT || "Notification from FlowForge",
            text: body,
            html: `<p>${escapeHtml(body)}</p>`,
        });
        console.log("Email sent: ", info.messageId);
        return info;
    } catch (error) {
        console.error("Error sending email:", error);
        throw error;
    }
}
