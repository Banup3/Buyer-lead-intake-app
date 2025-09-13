// app/api/buyers/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { createBuyerSchema } from "@/lib/validators";
import { getUserFromRequest } from "@/lib/auth";
import { rateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const user = await getUserFromRequest(req); // implement via NextAuth session
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ip = req.headers.get("x-forwarded-for") || req.headers.get("host") || "unknown";
  const limited = await rateLimit(user.id || ip);
  if (!limited.ok) return NextResponse.json({ error: "Rate limit" }, { status: 429 });

  const body = await req.json();

  const parse = createBuyerSchema.safeParse(body);
  if (!parse.success) {
    return NextResponse.json({ errors: parse.error.format() }, { status: 400 });
  }

  const data = parse.data;
  // create transaction with history
  const result = await prisma.$transaction(async (tx) => {
    const buyer = await tx.buyer.create({
      data: {
        ...data,
        tags: data.tags ?? [],
        ownerId: user.id,
      },
    });
    await tx.buyerHistory.create({
      data: {
        buyerId: buyer.id,
        changedBy: user.id,
        diff: { created: data },
      },
    });
    return buyer;
  });

  return NextResponse.json(result, { status: 201 });
}
