import {
    PieChart,
    Pie,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

const statusColors = {
    Applied: "#3b82f6",
    Interview: "#f59e0b",
    Offer: "#10b981",
    Rejected: "#ef4444",
};

function StatusDistributionChart({ data, total }) {
    const chartData = Object.entries(data).map(
        ([status, count]) => ({
            name: status,
            value: count,
            fill: statusColors[status],
        })
    );

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Status Distribution</CardTitle>

                <p className="text-sm text-muted-foreground">
                    Breakdown of your current application statuses.
                </p>
            </CardHeader>

            <CardContent>
                <div className="relative h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={chartData.filter(
                                    (item) => item.value > 0
                                )}
                                dataKey="value"
                                nameKey="name"
                                innerRadius="60%"
                                outerRadius="90%"
                                paddingAngle={3}
                                stroke="none"
                            />

                            <Tooltip
                                contentStyle={{
                                    borderRadius: "10px",
                                    border: "1px solid #e4e4e7",
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold">
                            {total}
                        </span>

                        <span className="text-xs text-muted-foreground">
                            Applications
                        </span>
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                    {chartData.map((item) => (
                        <div
                            key={item.name}
                            className="flex items-center justify-between gap-2"
                        >
                            <div className="flex items-center gap-2">
                                <span
                                    className="size-2.5 shrink-0 rounded-full"
                                    style={{
                                        backgroundColor: item.fill,
                                    }}
                                />

                                <span className="text-sm text-muted-foreground">
                                    {item.name}
                                </span>
                            </div>

                            <span className="text-sm font-semibold">
                                {item.value}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

export default StatusDistributionChart;