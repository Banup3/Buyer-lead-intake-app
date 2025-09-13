import Papa from "papaparse";
import { createBuyerSchema } from "@/lib/validators";

export async function POST(req: Request) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const text = await req.text(); // if client sends CSV text
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  if (parsed.data.length > 200) return NextResponse.json({ error: "Max 200 rows" }, { status: 400 });

  const validRows = [];
  const errors = [];

  parsed.data.forEach((row: any, idx: number) => {
    // map and coerce, e.g., bhk from "1" -> "1" etc.
    const mapped = {
      fullName: row.fullName?.trim(),
      email: row.email?.trim(),
      phone: row.phone?.trim(),
      city: row.city,
      propertyType: row.propertyType,
      bhk: row.bhk || undefined,
      purpose: row.purpose,
      budgetMin: row.budgetMin ? parseInt(row.budgetMin, 10) : undefined,
      budgetMax: row.budgetMax ? parseInt(row.budgetMax, 10) : undefined,
      timeline: row.timeline,
      source: row.source,
      notes: row.notes,
      tags: row.tags ? row.tags.split("|").map((t:string)=>t.trim()).filter(Boolean) : []
    };
    const res = createBuyerSchema.safeParse(mapped);
    if (!res.success) {
      errors.push({ row: idx + 2, message: res.error.errors.map(e => e.message).join("; ") });
    } else {
      validRows.push(res.data);
    }
  });

  // Insert valid rows in a transaction
  const inserted = [];
  if (validRows.length) {
    const result = await prisma.$transaction(async (tx) => {
      const created = [];
      for (const r of validRows) {
        const b = await tx.buyer.create({
          data: { ...r, ownerId: user.id, tags: r.tags ?? [] }
        });
        await tx.buyerHistory.create({
          data: { buyerId: b.id, changedBy: user.id, diff: { created: r } }
        });
        created.push(b);
      }
      return created;
    });
    inserted.push(...result);
  }

  return NextResponse.json({ inserted: inserted.length, errors }, { status: 200 });
}
