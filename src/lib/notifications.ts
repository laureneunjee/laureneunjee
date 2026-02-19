/**
 * Order Management notification routing.
 *
 * Sends email to the Order Management team when a customer submits
 * a change or cancellation request.
 *
 * Uses nodemailer with SMTP credentials from environment variables.
 */

import nodemailer from "nodemailer";

interface NotificationPayload {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  requestType: "Cancel" | "Change" | "Urgent Change";
  message: string;
  currentStatus: string;
  timestamp: string;
}

function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "localhost",
    port: parseInt(process.env.SMTP_PORT ?? "587"),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendOrderNotification(payload: NotificationPayload): Promise<void> {
  const { orderNumber, customerName, customerEmail, requestType, message, currentStatus, timestamp } =
    payload;

  const isUrgent = requestType === "Urgent Change";
  const subjectPrefix = isUrgent ? "[URGENT] " : "";
  const subject = `${subjectPrefix}Order ${requestType} Request — #${orderNumber}`;

  const html = `
    <div style="font-family: Inter, Segoe UI, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: ${isUrgent ? "#f97316" : "#7B2FBE"}; color: white; padding: 16px 24px; border-radius: 8px 8px 0 0;">
        <h2 style="margin: 0;">${subjectPrefix}Order ${requestType} Request</h2>
      </div>
      <div style="border: 1px solid #e5e7eb; border-top: none; padding: 24px; border-radius: 0 0 8px 8px; background: #fff;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #6b7280; width: 160px;">Order Number</td><td style="font-weight: 600;">#${orderNumber}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">Customer Name</td><td>${customerName}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">Customer Email</td><td><a href="mailto:${customerEmail}">${customerEmail}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">Request Type</td><td><strong style="color: ${isUrgent ? "#f97316" : "#7B2FBE"};">${requestType}</strong></td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">Current Status</td><td>${currentStatus}</td></tr>
          <tr><td style="padding: 8px 0; color: #6b7280;">Timestamp</td><td>${timestamp}</td></tr>
        </table>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
        <h3 style="margin-top: 0; color: #374151;">Customer Message</h3>
        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; white-space: pre-wrap;">${message}</div>
        ${
          isUrgent
            ? `<div style="margin-top: 16px; background: #fff7ed; border: 1px solid #f97316; border-radius: 6px; padding: 12px; color: #c2410c;">
            ⚠️ <strong>URGENT:</strong> This order is currently in production. Please respond within 1 business hour.
          </div>`
            : ""
        }
      </div>
    </div>
  `;

  const transport = createTransport();
  await transport.sendMail({
    from: `"NZXT Order Tracker" <${process.env.SMTP_USER}>`,
    to: process.env.ORDER_MGMT_EMAIL ?? "order-management@nzxt.com",
    subject,
    html,
  });
}
