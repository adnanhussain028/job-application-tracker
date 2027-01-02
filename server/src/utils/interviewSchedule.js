export const applicationSummary = {
    select: {
        id: true,
        company: true,
        position: true,
    },
};

export function upcomingInterviews(db, userId) {
    return db.interview.findMany({
        where: {
            application: { userId },
            status: "Scheduled",
            scheduledAt: { gte: new Date() },
        },

        orderBy: [
            { scheduledAt: "asc" },
            { id: "asc" },
        ],

        take: 5,

        select: {
            id: true,
            title: true,
            scheduledAt: true,
            duration: true,
            mode: true,
            type: true,
            application: applicationSummary,
        },
    });
}

// PostgreSQL intervals are half-open.
// A round ending at 11 can be followed by one at 11.

async function checkSlot(tx, userId, id, slot, confirmed) {
    const start = slot.scheduledAt;

    const end = new Date(
        start.getTime() + slot.duration * 60000
    );

    const matches = await tx.$queryRaw`
        SELECT
            i.id,
            i.title,
            i."scheduledAt",
            i.duration,
            a.company,
            a.position,

            (
                a.id = ${slot.applicationId}::uuid
                AND i."scheduledAt" = ${start}::timestamptz
            ) AS duplicate

        FROM "Interview" i

        JOIN "Applications" a
        ON i."applicationId" = a.id

        WHERE a."userId" = ${userId}::uuid
        AND i.status = 'Scheduled'

        AND i.id IS DISTINCT FROM ${id}::uuid

        AND i."scheduledAt" < ${end}::timestamptz

        AND i."scheduledAt" + i.duration * INTERVAL '1 minute'
            > ${start}::timestamptz

        ORDER BY duplicate DESC, i."scheduledAt", i.id

        LIMIT 5
    `;

    if (matches[0]?.duplicate) {
        return duplicateSlot();
    }

    if (matches.length && !confirmed) {
        return {
            code: "INTERVIEW_OVERLAP",
            message: "Another interview overlaps this time. Schedule anyway?",
            overlaps: matches,
        };
    }
}

export function duplicateSlot() {
    return {
        code: "DUPLICATE_INTERVIEW",
        message:
            "An interview is already scheduled for this application at that time.",
    };
}

export async function saveInterview(
    db,
    userId,
    id,
    input,
    confirmed
) {
    return db.$transaction(
        async (tx) => {

            // Serialize schedule checks for this user,
            // including simultaneous requests.

            await tx.$queryRaw`
                SELECT id
                FROM "User"
                WHERE id = ${userId}::uuid
                FOR UPDATE
            `;

            const existing = id
                ? await tx.interview.findFirst({
                      where: {
                          id,
                          application: { userId },
                      },
                  })
                : null;

            if (id && !existing) {
                return null;
            }

            const slot = { ...existing, ...input };

            if (
                !id &&
                !(await tx.applications.findFirst({
                    where: {
                        id: slot.applicationId,
                        userId,
                    },
                    select: { id: true },
                }))
            ) {
                return null;
            }

            const changed =
                !existing ||
                existing.status !== slot.status ||
                existing.duration !== slot.duration ||
                existing.scheduledAt.getTime() !==
                    slot.scheduledAt.getTime();

            if (slot.status === "Scheduled" && changed) {
                const conflict = await checkSlot(
                    tx,
                    userId,
                    id,
                    slot,
                    confirmed,
                );

                if (conflict) {
                    return { conflict };
                }
            }

            const include = {
                application: applicationSummary,
            };

            const interview = id
                ? await tx.interview.update({
                      where: {
                          id,
                          application: { userId },
                      },
                      data: input,
                      include,
                  })
                : await tx.interview.create({
                      data: input,
                      include,
                  });

            return { interview };
        },

        { isolationLevel: "ReadCommitted" },
    );
}