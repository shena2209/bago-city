export const prerender = false;

function escapeHtml(value) {
    return value
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

export async function POST({ request }) {
    try {
        const formData = await request.formData();


        if (formData.get("website")) {
            return Response.json({ ok: true });
        }


        const name = String(formData.get("name") ?? "").trim();
        const email = String(formData.get("email") ?? "").trim();
        const message = String(formData.get("message") ?? "").trim();
        const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);


        if (
            !name ||
            !emailLooksValid ||
            !message ||
            name.length > 100 ||
            message.length > 2000
        ) {
            return Response.json(
                { ok: false, error: "Please enter a valid name, email, and message." },
                { status: 400 }
            );
        }


        const { RESEND_API_KEY, CONTACT_TO_EMAIL } = await import("astro:env/server");
        if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
            console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
            return Response.json(
                { ok: false, error: "The message service is not configured. Please try again later." },
                { status: 503 }
            );
        }


        const { Resend } = await import("resend");
        const resend = new Resend(RESEND_API_KEY);
        const safeName = escapeHtml(name);
        const safeEmail = escapeHtml(email);
        const safeMessage = escapeHtml(message).replaceAll("\n", "<br>");

        const { error } = await resend.emails.send({
            from: "Website Contact <onboarding@resend.dev>",
            to: CONTACT_TO_EMAIL,
            replyTo: email,
            subject: "New website contact message",
            text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
            html: `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body style="margin:0;padding:32px 16px;background:#f2f5f3;font-family:Arial,sans-serif;color:#1f2933;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:533px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dfe7e2;">
      <tr>
        <td style="background:#173f35;padding:28px;">
          <h1 style="margin:0 0 8px;font-size:23px;line-height:1.2;letter-spacing:2px;color:#e4b84b;">SHENA</h1>
          <p style="margin:0;font-size:13px;color:#ffffff;">New message from your contact form</p>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h2 style="margin:0 0 20px;font-size:16px;line-height:1.4;color:#1f2933;">Contact details</h2>
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;font-size:13px;">
            <tr>
              <td style="padding:8px 0;color:#173f35;"><strong>Name:</strong> <span style="color:#1f2933;">${safeName}</span></td>
            </tr>
            <tr>
              <td style="padding:8px 0;color:#173f35;"><strong>Email:</strong>
                <a href="mailto:${safeEmail}" style="color:#0f766e;">${safeEmail}</a>
              </td>
            </tr>
          </table>
          <div style="margin-top:18px;">
            <p style="margin:0 0 10px;font-size:13px;font-weight:bold;color:#173f35;">Message</p>
            <div style="padding:16px;background:#f7f9f8;border-left:4px solid #e4b84b;border-radius:4px;font-size:13px;line-height:1.7;color:#1f2933;">
              ${safeMessage}
            </div>
          </div>
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;border-top:1px solid #edf1ee;background:#fafbfa;font-size:11px;line-height:1.5;color:#738079;">
          Sent from the SHENA website. Reply directly to this email to respond.
        </td>
      </tr>
    </table>
  </body>
</html>`,
        });

        if (error) {
            console.error(error);
            return Response.json(
                { ok: false, error: "The message could not be sent. Please try again." },
                { status: 502 }
            );
        }

        return Response.json({ ok: true });
    } catch (error) {
        console.error("Contact form request failed:", error);
        return Response.json(
            { ok: false, error: "The message could not be sent due to a server error. Please try again later." },
            { status: 500 }
        );
    }
}
