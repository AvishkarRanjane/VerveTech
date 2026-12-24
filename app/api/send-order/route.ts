import { NextResponse } from "next/server";
import { z } from "zod";
import { MOCK_PRODUCTS } from "@/lib/mockProducts";
import { checkRateLimit, getClientIp, sanitizePlainText, verifySameOrigin } from "@/lib/security";

const orderItemSchema = z.object({
  productId: z.string().trim().min(1).max(128),
  title: z.string().trim().min(1).max(160),
  price: z.number().finite().positive().max(1_000_000),
  quantity: z.number().int().min(1).max(99),
  imageUrl: z.string().trim().max(2048).optional(),
});

const sendOrderSchema = z.object({
  id: z.string().trim().min(1).max(128).optional(),
  customerName: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  customerEmail: z.string().trim().email("Valid email is required").max(160),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s\-()]{8,20}$/, "Valid phone number is required"),
  customerAddress: z.string().trim().min(10, "Complete address is required").max(500),
  items: z.array(orderItemSchema).min(1, "Cart cannot be empty").max(50),
});

const catalogPriceById = new Map<string, { title: string; price: number }>(
  MOCK_PRODUCTS.map((p) => [p.id, { title: p.title, price: p.discountPrice ?? p.price }])
);

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }

  const clientIp = getClientIp(request);
  const rate = checkRateLimit(`send-order:${clientIp}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many order requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = sendOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid order details" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const orderId = sanitizePlainText(data.id || crypto.randomUUID(), 128);

  // Recompute line-item prices using canonical catalog prices when available
  const verifiedItems = data.items.map((item) => {
    const catalogEntry = catalogPriceById.get(item.productId);
    const verifiedPrice = catalogEntry ? catalogEntry.price : item.price;
    const verifiedTitle = catalogEntry ? catalogEntry.title : sanitizePlainText(item.title, 160);
    return {
      ...item,
      title: verifiedTitle,
      price: verifiedPrice,
    };
  });

  const computedTotal = verifiedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const managerNumber = process.env.MANAGER_WHATSAPP_NUMBER;

  if (!token || !phoneNumberId || !managerNumber) {
    return NextResponse.json({
      success: true,
      mocked: true,
      orderId,
      verifiedTotal: computedTotal,
      verifiedItems,
    });
  }

  try {
    const itemsList = verifiedItems
      .map((i) => `- ${i.quantity}x ${i.title} (₹${i.price})`)
      .join("\n");

    const message = [
      "New VerveTech Order!",
      "",
      `Customer: ${sanitizePlainText(data.customerName, 100)}`,
      `Email: ${sanitizePlainText(data.customerEmail, 160)}`,
      `Phone: ${sanitizePlainText(data.customerPhone, 24)}`,
      `Address: ${sanitizePlainText(data.customerAddress, 500)}`,
      "",
      "Items:",
      itemsList,
      "",
      `Total: ₹${computedTotal}`,
      `Order ID: ${orderId}`,
      `Time: ${new Date().toISOString()}`,
    ].join("\n");

    const url = `https://graph.facebook.com/v18.0/${encodeURIComponent(phoneNumberId)}/messages`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to: managerNumber,
        type: "text",
        text: {
          preview_url: false,
          body: message,
        },
      }),
    });

    const responseData = await response.json();

    if (!response.ok) {
      console.error("WhatsApp API Error:", responseData);
      return NextResponse.json(
        { error: "Unable to dispatch order notification at this time." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      orderId,
      verifiedTotal: computedTotal,
      verifiedItems,
      messageId: responseData.messages?.[0]?.id,
    });
  } catch (error) {
    console.error("Send Order API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
