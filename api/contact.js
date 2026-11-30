export default async function handler(request, response) {
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    return response.status(405).json({ error: "Method not allowed" });
  }

  const formId = process.env.FORMSPREE_FORM_ID;
  if (!formId) {
    return response.status(503).json({
      error: "Contact form is not configured. Set FORMSPREE_FORM_ID in Vercel project settings."
    });
  }

  const body = request.body || {};
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();

  if (!name || !email || !message) {
    return response.status(400).json({ error: "Missing required fields." });
  }

  const serviceLabel = body.serviceLabel || body.service || "Not specified";
  const payload = {
    name,
    email,
    phone: body.phone ? String(body.phone).trim() : "Not provided",
    business: body.business ? String(body.business).trim() : "Not provided",
    service: serviceLabel,
    message,
    _replyto: email,
    _subject: "Consultation request from " + name
  };

  try {
    const upstream = await fetch("https://formspree.io/f/" + formId, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await upstream.json().catch(function () {
      return {};
    });

    if (!upstream.ok) {
      return response.status(upstream.status).json(data);
    }

    return response.status(200).json({ ok: true });
  } catch {
    return response.status(502).json({ error: "Could not reach the form service." });
  }
}