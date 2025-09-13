const existing = await prisma.buyer.findUnique({ where: { id } });
if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

if (existing.ownerId !== user.id && !user.isAdmin) {
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

if (existing.updatedAt.getTime() !== new Date(input.updatedAt).getTime()) {
  return NextResponse.json({ error: "Stale", message: "Record changed, please refresh" }, { status: 409 });
}

// proceed to update in a transaction and create history diff
