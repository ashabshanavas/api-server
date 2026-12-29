import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const {
      brandName,
      contactName,
      email,
      phone,
      outletsCount,
      notes,
    } = await request.json();

    // Validate required fields
    if (!brandName || !contactName || !email || !phone) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }

    const senderEmail = process.env.GMAIL_USER;
    const appPassword = process.env.GMAIL_APP_PASSWORD;

    const recipients = (process.env.NOTIFICATION_EMAILS || "")
      .split(",")
      .map((address) => address.trim())
      .filter(Boolean);

    if (!senderEmail || !appPassword || recipients.length === 0) {
      console.error("Gmail environment variables are missing.");

      return NextResponse.json(
        { error: "Email service is not configured." },
        { status: 500 }
      );
    }

    // Connect to Gmail SMTP
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: senderEmail,
        pass: appPassword.replace(/\s/g, ""),
      },
    });

    // Build notification email
    const emailContent = `
NEW BRAND REGISTRATION - BIG DEALZ

Brand / Store Name: ${brandName}

Contact Person: ${contactName}

Business Email: ${email}

Phone / WhatsApp: ${phone}

Number of Outlets: ${outletsCount || "Not specified"}

Additional Details:
${notes || "No additional details provided."}

---------------------------------
Submitted through Big Dealz website
    `;

    // Send to both Gmail addresses
    await transporter.sendMail({
      from: `"Big Dealz" <${senderEmail}>`,
      to: recipients,
      replyTo: email,
      subject: `New Brand Registration: ${brandName}`,
      text: emailContent,
    });

    return NextResponse.json({
      success: true,
      message: "Registration submitted successfully.",
    });
  } catch (error) {
    console.error("Brand registration email error:", error);

    return NextResponse.json(
      { error: "Unable to submit your request. Please try again." },
      { status: 500 }
    );
  }
}