import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

function MonthlyApplicationsChart({ data }) {
    const chartData = data.map((item) => ({
        ...item,
        label: new Date(`${item.month}-01T00:00:00Z`)
            .toLocaleDateString("en-US", {
                month: "short",
                year: "numeric",
                timeZone: "UTC",
            }),
    }));

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Application Trends</CardTitle>

                <p className="text-sm text-muted-foreground">
                    Applications submitted each month.
                </p>
            </CardHeader>

            <CardContent>
                {chartData.length === 0 ? (
                    <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
                        No dated applications available.
                    </div>
                ) : (
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={chartData}
                                margin={{
                                    top: 10,
                                    right: 10,
                                    left: -20,
                                    bottom: 5,
                                }}
                            >
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="#e4e4e7"
                                />

                                <XAxis
                                    dataKey="label"
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                    tickMargin={10}
                                    minTickGap={20}
                                />

                                <YAxis
                                    allowDecimals={false}
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                />

                                <Tooltip
                                    cursor={{ fill: "#f4f4f5" }}
                                    contentStyle={{
                                        borderRadius: "10px",
                                        border: "1px solid #e4e4e7",
                                    }}
                                />

                                <Bar
                                    dataKey="count"
                                    name="Applications"
                                    fill="#2563eb"
                                    radius={[6, 6, 0, 0]}
                                    maxBarSize={60}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

export default MonthlyApplicationsChart;