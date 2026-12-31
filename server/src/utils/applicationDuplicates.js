const exactConflict = {
  success: false,
  code: "DUPLICATE_APPLICATION",
  message: "You already saved this application. Edit the existing entry to change its status.",
};

export async function saveApplication(prisma, userId, id, data, confirmed) {
  try {
    return await prisma.$transaction(async (tx) => {
      // Serialize saves for this owner so the second request sees the first.
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${userId}::uuid FOR UPDATE`;
      const previous = id
        ? await tx.applications.findUniqueOrThrow({ where: { id, userId } })
        : null;
      const candidate = { ...previous, ...data };
      const { company, position, location, appliedDate, jobUrl } = candidate;
      const date = appliedDate?.toISOString().slice(0, 10) ?? null;

      // Status alone doesn't change the identity of an application.
      const check = !id || ["company", "position", "location", "appliedDate", "jobUrl"]
        .some((key) => Object.hasOwn(data, key));

      if (check) {
        const matches = await tx.$queryRaw`
          SELECT "location", "appliedDate", "status"::text AS status,
            (public.application_key("location") = public.application_key(${location ?? null}::text)
             AND "appliedDate" IS NOT DISTINCT FROM ${date}::date
             AND btrim(coalesce("jobUrl", '')) = btrim(coalesce(${jobUrl ?? null}::text, ''))
            ) AS exact
          FROM "Applications"
          WHERE "userId" = ${userId}::uuid
            AND "id" IS DISTINCT FROM ${id ?? null}::uuid
            AND public.application_key("company") = public.application_key(${company}::text)
            AND public.application_key("position") = public.application_key(${position}::text)
          ORDER BY exact DESC, "createdAt" DESC, "id"
          LIMIT 6
        `;
        if (matches[0]?.exact) return { conflict: exactConflict };
        if (matches.length && !confirmed) {
          return { conflict: {
            success: false,
            code: "SIMILAR_APPLICATION",
            message: "You already have an application for this role at this company.",
            matches: matches.slice(0, 5).map(({ location, appliedDate, status }) =>
              ({ location, appliedDate, status })),
            hasMore: matches.length > 5,
          } };
        }
      }

      const application = id
        ? await tx.applications.update({ where: { id, userId }, data })
        : await tx.applications.create({ data: { ...data, userId } });
      return { application };
    }, { isolationLevel: "ReadCommitted" });
  } catch (error) {
    // The unique index also covers concurrent or out-of-band inserts.
    if (error.code === "P2002") return { conflict: exactConflict };
    throw error;
  }
}
