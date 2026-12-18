import nodemailer from "nodemailer";

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    };

    return entities[character];
  });

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata"
  });

export const sendBookingNotification = async ({ booking, vehicle }) => {
  const {
    EMAIL_USER,
    EMAIL_PASS,
    ADMIN_NOTIFICATION_EMAIL
  } = process.env;

  if (!EMAIL_USER || !EMAIL_PASS || !ADMIN_NOTIFICATION_EMAIL) {
    console.warn(
      "Booking email notification skipped: email environment variables are missing."
    );
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS
    }
  });

  const vehicleName = vehicle?.name || "Vehicle";
  const bookingId = booking._id.toString();

  const customerName = escapeHtml(booking.customerName);
  const customerEmail = escapeHtml(booking.customerEmail);
  const customerPhone = escapeHtml(booking.customerPhone);
  const safeVehicleName = escapeHtml(vehicleName);
  const pickupAddress = escapeHtml(booking.pickupLocation.address);

  const pickupDate = formatDate(booking.pickupDate);
  const returnDate = formatDate(booking.returnDate);

  const totalAmount = Number(booking.totalAmount).toLocaleString("en-IN");

  await transporter.sendMail({
    from: `"REVORA Bookings" <${EMAIL_USER}>`,
    to: ADMIN_NOTIFICATION_EMAIL,
    subject: `New Booking Request – ${vehicleName} | REVORA`,
    text: `
A new booking request has been received on REVORA.

Booking ID: ${bookingId}
Customer: ${booking.customerName}
Email: ${booking.customerEmail}
Phone: ${booking.customerPhone}
Vehicle: ${vehicleName}
Pickup Date: ${pickupDate}
Return Date: ${returnDate}
Pickup Location: ${booking.pickupLocation.address}
Total Amount: Rs. ${totalAmount}
Status: Pending

Please log in to the REVORA Admin Dashboard to review this booking.
`,
    html: `
      <div style="font-family:Arial,sans-serif;max-width:620px;margin:auto;color:#253044;">
        <div style="background:#142b4a;padding:25px;text-align:center;">
          <h1 style="color:#ffffff;margin:0;letter-spacing:3px;">REVORA</h1>
          <p style="color:#dce7f5;margin:8px 0 0;">Your Journey. Your Choice.</p>
        </div>

        <div style="padding:25px;border:1px solid #e5eaf0;">
          <h2 style="color:#142b4a;">New Booking Request!</h2>
          <p>A customer has successfully submitted a new booking request.</p>

          <div style="background:#f3f6fa;padding:18px;border-radius:8px;">
            <p><strong>Booking ID:</strong> ${bookingId}</p>
            <p><strong>Customer:</strong> ${customerName}</p>
            <p><strong>Email:</strong> ${customerEmail}</p>
            <p><strong>Phone:</strong> ${customerPhone}</p>
            <p><strong>Vehicle:</strong> ${safeVehicleName}</p>
            <p><strong>Pickup Date:</strong> ${pickupDate}</p>
            <p><strong>Return Date:</strong> ${returnDate}</p>
            <p><strong>Pickup Location:</strong> ${pickupAddress}</p>
            <p><strong>Total Amount:</strong> ₹${totalAmount}</p>
            <p><strong>Status:</strong> Pending</p>
          </div>

          <p style="margin-top:22px;">
            Please log in to your REVORA Admin Dashboard to review this request.
          </p>
          <p style="color:#718096;font-size:12px;">This is an automatic notification from REVORA.</p>
        </div>
      </div>
    `
  });

  console.log(`Booking notification email sent for booking ${bookingId}.`);
};