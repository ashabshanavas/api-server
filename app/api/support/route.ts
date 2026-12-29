
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      category,
      subject,
      message,
    } = body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof category !== "string" ||
      typeof subject !== "string" ||
      typeof message !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid form submission." },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanCategory = category.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (
      !cleanName ||
      !cleanEmail ||
      !cleanCategory ||
      !cleanSubject ||
      cleanMessage.length < 10
    ) {
      return NextResponse.json(
        { error: "Please complete all required fields." },
        { status: 400 }
      );
    }

    if (
      cleanName.length > 100 ||
      cleanEmail.length > 254 ||
      cleanCategory.length > 100 ||
      cleanSubject.length > 150 ||
      cleanMessage.length > 5000
    ) {
      return NextResponse.json(
        { error: "One or more fields exceed the allowed length." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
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
      console.error("Support email environment variables are missing.");

      return NextResponse.json(
        { error: "Email service is not configured." },
        { status: 500 }
      );
    }

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: senderEmail,
        pass: appPassword.replace(/\s/g, ""),
      },
    });

    const emailContent = `
NEW BIG DEALZ SUPPORT MESSAGE

Name: ${cleanName}

Email: ${cleanEmail}

Category: ${cleanCategory}

Subject: ${cleanSubject}

Message:
${cleanMessage}

----------------------------------
Submitted through Big Dealz Support
Website: https://bigdealz.org/support
    `;

    await transporter.sendMail({
      from: `"Big Dealz Support" <${senderEmail}>`,
      to: recipients,
      replyTo: cleanEmail,
      subject: `[Big Dealz Support] ${cleanCategory}: ${cleanSubject}`,
      text: emailContent,
    });

    return NextResponse.json({
      success: true,
      message: "Your message has been sent successfully.",
    });
  } catch (error) {
    console.error("Support email error:", error);

    return NextResponse.json(
      { error: "Unable to send your message. Please try again later." },
      { status: 500 }
    );
  }
}
