const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

export async function sendVerificationCode(email, code, env) {
  const apiKey = env.BREVO_API_KEY;
  const senderEmail = env.BREVO_FROM_EMAIL;
  const senderName = env.BREVO_SENDER_NAME;

  if (!apiKey || !senderEmail || !senderName) {
    throw new Error("Email service is not configured.");
  }

  const response = await fetch(BREVO_API_URL, {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: senderName,
        email: senderEmail,
      },
      to: [{ email }],
      subject: "Your RehabLens verification code",
      textContent:
        `Your RehabLens verification code is ${code}. ` +
        "It is valid for 10 minutes. " +
        "If you did not request this code, please ignore this email.",
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error("Verification email could not be sent.");
  }
}
