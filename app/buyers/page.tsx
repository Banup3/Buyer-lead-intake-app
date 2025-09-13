// server helper
export async function getBuyers({ page=1, filters={}, q, sort="updatedAt_desc" }) {
  const take = 10;
  const skip = (page - 1) * take;

  const where: any = {};
  if (filters.city) where.city = filters.city;
  if (filters.propertyType) where.propertyType = filters.propertyType;
  if (filters.status) where.status = filters.status;
  if (filters.timeline) where.timeline = filters.timeline;
  if (q) {
    where.OR = [
      { fullName: { contains: q, mode: "insensitive" } },
      { phone: { contains: q } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  const orderBy = sort === "updatedAt_desc" ? { updatedAt: "desc" } : { updatedAt: "asc" };

  const [total, data] = await prisma.$transaction([
    prisma.buyer.count({ where }),
    prisma.buyer.findMany({
      where,
      orderBy,
      skip,
      take,
      select: {
        id: true, fullName: true, phone: true, city: true, propertyType: true,
        budgetMin: true, budgetMax: true, timeline: true, status: true, updatedAt: true
      }
    })
  ]);

  return { total, data, page, pageSize: take };
}
