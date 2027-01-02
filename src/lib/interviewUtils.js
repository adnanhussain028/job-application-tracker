export const interviewTypes = [
    { value: "Screening", label: "Screening" },
    { value: "OnlineAssessment", label: "Online Assessment" },
    { value: "Technical", label: "Technical" },
    { value: "SystemDesign", label: "System Design" },
    { value: "Managerial", label: "Managerial" },
    { value: "HR", label: "HR" },
    { value: "Other", label: "Other" },
];

export const interviewModes = [
    { value: "Online", label: "Online" },
    { value: "InPerson", label: "In Person" },
    { value: "Phone", label: "Phone" },
];

export const interviewStatuses = [
    "Scheduled",
    "Completed",
    "Cancelled",
];

export const interviewStatusStyles = {
    Scheduled: "bg-blue-100 text-blue-700",
    Completed: "bg-emerald-100 text-emerald-700",
    Cancelled: "bg-red-100 text-red-700",
};

export const getInterviewTypeLabel = (type) => {
    return interviewTypes.find(
        (item) => item.value === type
    )?.label ?? type;
};

export const getInterviewModeLabel = (mode) => {
    return interviewModes.find(
        (item) => item.value === mode
    )?.label ?? mode;
};

export const formatInterviewDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

export const formatInterviewTime = (date) => {
    return new Date(date).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
};

export const toLocalDateTime = (value) => {
    if (!value) return "";

    const date = new Date(value);

    const pad = (number) =>
        String(number).padStart(2, "0");

    return (
        `${date.getFullYear()}-` +
        `${pad(date.getMonth() + 1)}-` +
        `${pad(date.getDate())}T` +
        `${pad(date.getHours())}:` +
        `${pad(date.getMinutes())}`
    );
};

export const getInterviewError = (error) => {
    const data = error.response?.data;

    if (data?.errors?.length) {
        return data.errors[0].message;
    }

    return data?.message ||
        "Something went wrong. Please try again.";
};