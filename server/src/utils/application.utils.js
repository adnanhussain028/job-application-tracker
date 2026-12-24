export const prepareApplicationData = (data) => {
    const result = { ...data };

    if (data.location !== undefined) {
        result.location = data.location || null;
    }

    if (data.jobUrl !== undefined) {
        result.jobUrl = data.jobUrl || null;
    }

    if (data.appliedDate !== undefined) {
        result.appliedDate = data.appliedDate
            ? new Date(`${data.appliedDate}T00:00:00.000Z`)
            : null;
    }

    return result;
};