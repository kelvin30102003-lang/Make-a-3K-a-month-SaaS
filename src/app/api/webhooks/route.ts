export async function POST() { return Response.json({ error: "Webhook handler not configured" }, { status: 501 }); }
