"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart as BarChartIcon } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

// Event-based report data
const eventReportData = [
  {
    event: "치앙마이 5일 패키지 - 김민수",
    region: "치앙마이",
    guide: "김태양",
    revenue: 8500000,
    cost: 4200000,
    profit: 4300000,
    profitRate: 50.6,
  },
  {
    event: "방콕+파타야 7일 - 이수진",
    region: "방콕",
    guide: "Somchai K.",
    revenue: 12000000,
    cost: 6800000,
    profit: 5200000,
    profitRate: 43.3,
  },
  {
    event: "치앙마이 가족 여행 - 한승우",
    region: "치앙마이",
    guide: "이하늘",
    revenue: 6200000,
    cost: 3100000,
    profit: 3100000,
    profitRate: 50.0,
  },
  {
    event: "라오스 문화 탐방 - 장미영",
    region: "라오스",
    guide: "Kham L.",
    revenue: 4800000,
    cost: 2600000,
    profit: 2200000,
    profitRate: 45.8,
  },
  {
    event: "치앙마이 골프 투어 - 최철호",
    region: "치앙마이",
    guide: "박별",
    revenue: 15000000,
    cost: 9200000,
    profit: 5800000,
    profitRate: 38.7,
  },
  {
    event: "치앙마이 럭셔리 7일 - 박지현",
    region: "치앙마이",
    guide: "김태양",
    revenue: 9800000,
    cost: 5500000,
    profit: 4300000,
    profitRate: 43.9,
  },
  {
    event: "방콕 쇼핑 투어 - 김소라",
    region: "방콕",
    guide: "Somchai K.",
    revenue: 7200000,
    cost: 3800000,
    profit: 3400000,
    profitRate: 47.2,
  },
  {
    event: "치앙마이+치앙라이 6일 - 이영희",
    region: "치앙마이",
    guide: "이하늘",
    revenue: 8800000,
    cost: 4500000,
    profit: 4300000,
    profitRate: 48.9,
  },
];

// Guide-based report data
const guideReportData = [
  {
    guide: "김태양",
    region: "치앙마이",
    tourCount: 12,
    revenue: 18300000,
    cost: 9700000,
    profit: 8600000,
    profitRate: 47.0,
  },
  {
    guide: "이하늘",
    region: "치앙마이",
    tourCount: 8,
    revenue: 15000000,
    cost: 7600000,
    profit: 7400000,
    profitRate: 49.3,
  },
  {
    guide: "박별",
    region: "치앙마이",
    tourCount: 6,
    revenue: 15000000,
    cost: 9200000,
    profit: 5800000,
    profitRate: 38.7,
  },
  {
    guide: "Somchai K.",
    region: "방콕",
    tourCount: 10,
    revenue: 19200000,
    cost: 10600000,
    profit: 8600000,
    profitRate: 44.8,
  },
  {
    guide: "Kham L.",
    region: "라오스",
    tourCount: 5,
    revenue: 4800000,
    cost: 2600000,
    profit: 2200000,
    profitRate: 45.8,
  },
];

// Region-based report data
const regionReportData = [
  {
    region: "치앙마이",
    tourCount: 26,
    revenue: 48300000,
    cost: 26500000,
    profit: 21800000,
    profitRate: 45.1,
  },
  {
    region: "방콕",
    tourCount: 10,
    revenue: 19200000,
    cost: 10600000,
    profit: 8600000,
    profitRate: 44.8,
  },
  {
    region: "라오스",
    tourCount: 5,
    revenue: 4800000,
    cost: 2600000,
    profit: 2200000,
    profitRate: 45.8,
  },
];

// Chart data per tab
const eventChartData = eventReportData.map((e) => ({
  name: e.event.split(" - ")[0].substring(0, 12),
  매출: Math.round(e.revenue / 10000),
  비용: Math.round(e.cost / 10000),
  이익: Math.round(e.profit / 10000),
}));

const guideChartData = guideReportData.map((g) => ({
  name: g.guide,
  매출: Math.round(g.revenue / 10000),
  비용: Math.round(g.cost / 10000),
  이익: Math.round(g.profit / 10000),
}));

const regionChartData = regionReportData.map((r) => ({
  name: r.region,
  매출: Math.round(r.revenue / 10000),
  비용: Math.round(r.cost / 10000),
  이익: Math.round(r.profit / 10000),
}));

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("ko-KR").format(amount) + "원";
}

function FilterBar({
  period,
  setPeriod,
  region,
  setRegion,
}: {
  period: string;
  setPeriod: (v: string) => void;
  region: string;
  setRegion: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">기간</span>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[160px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="1m">최근 1개월</SelectItem>
            <SelectItem value="3m">최근 3개월</SelectItem>
            <SelectItem value="6m">최근 6개월</SelectItem>
            <SelectItem value="1y">최근 1년</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium">지역</span>
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 지역</SelectItem>
            <SelectItem value="치앙마이">치앙마이</SelectItem>
            <SelectItem value="방콕">방콕</SelectItem>
            <SelectItem value="라오스">라오스</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

function ReportChart({ data }: { data: { name: string; 매출: number; 비용: number; 이익: number }[] }) {
  return (
    <div className="h-[350px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip
            formatter={(value) => `${Number(value).toLocaleString()}만원`}
          />
          <Legend />
          <Bar dataKey="매출" fill="#22c55e" radius={[4, 4, 0, 0]} />
          <Bar dataKey="비용" fill="#ef4444" radius={[4, 4, 0, 0]} />
          <Bar dataKey="이익" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function ReportsPage() {
  const [eventPeriod, setEventPeriod] = useState("3m");
  const [eventRegion, setEventRegion] = useState("all");
  const [guidePeriod, setGuidePeriod] = useState("3m");
  const [guideRegion, setGuideRegion] = useState("all");
  const [regionPeriod, setRegionPeriod] = useState("3m");
  const [regionRegion, setRegionRegion] = useState("all");

  const filteredEventData = eventReportData.filter(
    (e) => eventRegion === "all" || e.region === eventRegion
  );
  const filteredGuideData = guideReportData.filter(
    (g) => guideRegion === "all" || g.region === guideRegion
  );
  const filteredRegionData = regionReportData.filter(
    (r) => regionRegion === "all" || r.region === regionRegion
  );

  const filteredEventChart = filteredEventData.map((e) => ({
    name: e.event.split(" - ")[0].substring(0, 12),
    매출: Math.round(e.revenue / 10000),
    비용: Math.round(e.cost / 10000),
    이익: Math.round(e.profit / 10000),
  }));

  const filteredGuideChart = filteredGuideData.map((g) => ({
    name: g.guide,
    매출: Math.round(g.revenue / 10000),
    비용: Math.round(g.cost / 10000),
    이익: Math.round(g.profit / 10000),
  }));

  const filteredRegionChart = filteredRegionData.map((r) => ({
    name: r.region,
    매출: Math.round(r.revenue / 10000),
    비용: Math.round(r.cost / 10000),
    이익: Math.round(r.profit / 10000),
  }));

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <BarChartIcon className="size-6" />
          손익 보고서
        </h1>
        <p className="text-muted-foreground text-sm">
          행사별, 가이드별, 지역별 손익 현황을 분석합니다.
        </p>
      </div>

      <Tabs defaultValue="event">
        <TabsList>
          <TabsTrigger value="event">행사별</TabsTrigger>
          <TabsTrigger value="guide">가이드별</TabsTrigger>
          <TabsTrigger value="region">지역별</TabsTrigger>
        </TabsList>

        {/* Event Tab */}
        <TabsContent value="event" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>행사별 손익</CardTitle>
                <FilterBar
                  period={eventPeriod}
                  setPeriod={setEventPeriod}
                  region={eventRegion}
                  setRegion={setEventRegion}
                />
              </div>
            </CardHeader>
            <CardContent>
              <ReportChart data={filteredEventChart} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>행사</TableHead>
                    <TableHead>지역</TableHead>
                    <TableHead>가이드</TableHead>
                    <TableHead className="text-right">매출</TableHead>
                    <TableHead className="text-right">비용</TableHead>
                    <TableHead className="text-right">이익</TableHead>
                    <TableHead className="text-right">수익률</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEventData.map((row, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">{row.event}</TableCell>
                      <TableCell>{row.region}</TableCell>
                      <TableCell>{row.guide}</TableCell>
                      <TableCell className="text-right text-green-600">
                        {formatCurrency(row.revenue)}
                      </TableCell>
                      <TableCell className="text-right text-red-600">
                        {formatCurrency(row.cost)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-blue-600">
                        {formatCurrency(row.profit)}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.profitRate}%
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t-2 font-bold">
                    <TableCell colSpan={3}>합계</TableCell>
                    <TableCell className="text-right text-green-700">
                      {formatCurrency(
                        filteredEventData.reduce((s, r) => s + r.revenue, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right text-red-700">
                      {formatCurrency(
                        filteredEventData.reduce((s, r) => s + r.cost, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right text-blue-700">
                      {formatCurrency(
                        filteredEventData.reduce((s, r) => s + r.profit, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (filteredEventData.reduce((s, r) => s + r.profit, 0) /
                          filteredEventData.reduce(
                            (s, r) => s + r.revenue,
                            0
                          )) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Guide Tab */}
        <TabsContent value="guide" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>가이드별 손익</CardTitle>
                <FilterBar
                  period={guidePeriod}
                  setPeriod={setGuidePeriod}
                  region={guideRegion}
                  setRegion={setGuideRegion}
                />
              </div>
            </CardHeader>
            <CardContent>
              <ReportChart data={filteredGuideChart} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>가이드</TableHead>
                    <TableHead>지역</TableHead>
                    <TableHead className="text-right">투어 수</TableHead>
                    <TableHead className="text-right">매출</TableHead>
                    <TableHead className="text-right">비용</TableHead>
                    <TableHead className="text-right">이익</TableHead>
                    <TableHead className="text-right">수익률</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredGuideData.map((row, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">
                        {row.guide}
                      </TableCell>
                      <TableCell>{row.region}</TableCell>
                      <TableCell className="text-right">
                        {row.tourCount}회
                      </TableCell>
                      <TableCell className="text-right text-green-600">
                        {formatCurrency(row.revenue)}
                      </TableCell>
                      <TableCell className="text-right text-red-600">
                        {formatCurrency(row.cost)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-blue-600">
                        {formatCurrency(row.profit)}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.profitRate}%
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t-2 font-bold">
                    <TableCell colSpan={2}>합계</TableCell>
                    <TableCell className="text-right">
                      {filteredGuideData.reduce(
                        (s, r) => s + r.tourCount,
                        0
                      )}
                      회
                    </TableCell>
                    <TableCell className="text-right text-green-700">
                      {formatCurrency(
                        filteredGuideData.reduce((s, r) => s + r.revenue, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right text-red-700">
                      {formatCurrency(
                        filteredGuideData.reduce((s, r) => s + r.cost, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right text-blue-700">
                      {formatCurrency(
                        filteredGuideData.reduce((s, r) => s + r.profit, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (filteredGuideData.reduce((s, r) => s + r.profit, 0) /
                          filteredGuideData.reduce(
                            (s, r) => s + r.revenue,
                            0
                          )) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Region Tab */}
        <TabsContent value="region" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>지역별 손익</CardTitle>
                <FilterBar
                  period={regionPeriod}
                  setPeriod={setRegionPeriod}
                  region={regionRegion}
                  setRegion={setRegionRegion}
                />
              </div>
            </CardHeader>
            <CardContent>
              <ReportChart data={filteredRegionChart} />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>지역</TableHead>
                    <TableHead className="text-right">투어 수</TableHead>
                    <TableHead className="text-right">매출</TableHead>
                    <TableHead className="text-right">비용</TableHead>
                    <TableHead className="text-right">이익</TableHead>
                    <TableHead className="text-right">수익률</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRegionData.map((row, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="font-medium">
                        {row.region}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.tourCount}회
                      </TableCell>
                      <TableCell className="text-right text-green-600">
                        {formatCurrency(row.revenue)}
                      </TableCell>
                      <TableCell className="text-right text-red-600">
                        {formatCurrency(row.cost)}
                      </TableCell>
                      <TableCell className="text-right font-medium text-blue-600">
                        {formatCurrency(row.profit)}
                      </TableCell>
                      <TableCell className="text-right">
                        {row.profitRate}%
                      </TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="border-t-2 font-bold">
                    <TableCell>합계</TableCell>
                    <TableCell className="text-right">
                      {filteredRegionData.reduce(
                        (s, r) => s + r.tourCount,
                        0
                      )}
                      회
                    </TableCell>
                    <TableCell className="text-right text-green-700">
                      {formatCurrency(
                        filteredRegionData.reduce((s, r) => s + r.revenue, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right text-red-700">
                      {formatCurrency(
                        filteredRegionData.reduce((s, r) => s + r.cost, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right text-blue-700">
                      {formatCurrency(
                        filteredRegionData.reduce((s, r) => s + r.profit, 0)
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      {(
                        (filteredRegionData.reduce(
                          (s, r) => s + r.profit,
                          0
                        ) /
                          filteredRegionData.reduce(
                            (s, r) => s + r.revenue,
                            0
                          )) *
                        100
                      ).toFixed(1)}
                      %
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
