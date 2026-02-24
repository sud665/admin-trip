"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FileText,
  Clock,
  CalendarCheck,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  MapPin,
  Users,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// --- Sample Data ---

const statsCards = [
  {
    title: "이번 달 견적",
    value: "24건",
    change: "+12%",
    changeType: "up" as const,
    description: "전월 대비",
    icon: FileText,
    iconColor: "text-blue-600",
    iconBg: "bg-blue-50",
  },
  {
    title: "승인 대기",
    value: "5건",
    change: "-2건",
    changeType: "down" as const,
    description: "전일 대비",
    icon: Clock,
    iconColor: "text-amber-600",
    iconBg: "bg-amber-50",
  },
  {
    title: "진행 중 행사",
    value: "8건",
    change: "+3건",
    changeType: "up" as const,
    description: "이번 주",
    icon: CalendarCheck,
    iconColor: "text-emerald-600",
    iconBg: "bg-emerald-50",
  },
  {
    title: "이번 달 수익률",
    value: "23.5%",
    change: "+2.1%p",
    changeType: "up" as const,
    description: "전월 대비",
    icon: TrendingUp,
    iconColor: "text-violet-600",
    iconBg: "bg-violet-50",
  },
];

const recentQuotes = [
  {
    id: "Q-2026-0218",
    client: "한진관광",
    destination: "치앙마이",
    pax: 45,
    travelDate: "2026-03-15",
    totalPrice: "67,500,000원",
    status: "승인됨",
  },
  {
    id: "Q-2026-0219",
    client: "모두투어",
    destination: "방콕+파타야",
    pax: 32,
    travelDate: "2026-03-22",
    totalPrice: "48,000,000원",
    status: "승인 대기",
  },
  {
    id: "Q-2026-0220",
    client: "하나투어",
    destination: "다낭",
    pax: 28,
    travelDate: "2026-04-05",
    totalPrice: "39,200,000원",
    status: "초안",
  },
  {
    id: "Q-2026-0221",
    client: "롯데관광",
    destination: "라오스",
    pax: 20,
    travelDate: "2026-04-12",
    totalPrice: "30,000,000원",
    status: "승인 대기",
  },
  {
    id: "Q-2026-0222",
    client: "참좋은여행",
    destination: "치앙마이+치앙라이",
    pax: 38,
    travelDate: "2026-03-28",
    totalPrice: "57,000,000원",
    status: "승인됨",
  },
];

const upcomingEvents = [
  {
    id: 1,
    title: "한진관광 치앙마이 인센티브",
    date: "2026-03-15 ~ 03-19",
    guide: "쏨차이 (Somchai)",
    pax: 45,
    region: "치앙마이",
    status: "가이드 배정 완료",
  },
  {
    id: 2,
    title: "참좋은여행 치앙마이+치앙라이",
    date: "2026-03-28 ~ 04-02",
    guide: "나릿 (Narit)",
    pax: 38,
    region: "치앙마이",
    status: "가이드 배정 완료",
  },
  {
    id: 3,
    title: "모두투어 방콕+파타야",
    date: "2026-03-22 ~ 03-26",
    guide: "미배정",
    pax: 32,
    region: "방콕",
    status: "가이드 미배정",
  },
  {
    id: 4,
    title: "하나투어 다낭 단체관광",
    date: "2026-04-05 ~ 04-09",
    guide: "미배정",
    pax: 28,
    region: "다낭",
    status: "견적 검토 중",
  },
];

const pnlData = [
  { month: "9월", revenue: 45000000, cost: 35000000, profit: 10000000 },
  { month: "10월", revenue: 52000000, cost: 39000000, profit: 13000000 },
  { month: "11월", revenue: 48000000, cost: 37000000, profit: 11000000 },
  { month: "12월", revenue: 61000000, cost: 45000000, profit: 16000000 },
  { month: "1월", revenue: 55000000, cost: 42000000, profit: 13000000 },
  { month: "2월", revenue: 58000000, cost: 43000000, profit: 15000000 },
];

// --- Helper functions ---

function getStatusBadgeVariant(status: string) {
  switch (status) {
    case "승인됨":
      return "default" as const;
    case "승인 대기":
      return "secondary" as const;
    case "초안":
      return "outline" as const;
    case "반려됨":
      return "destructive" as const;
    default:
      return "secondary" as const;
  }
}

function getStatusBadgeColor(status: string) {
  switch (status) {
    case "승인됨":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "승인 대기":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "초안":
      return "bg-gray-100 text-gray-600 border-gray-200";
    case "반려됨":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
}

function getEventStatusColor(status: string) {
  switch (status) {
    case "가이드 배정 완료":
      return "bg-emerald-100 text-emerald-700";
    case "가이드 미배정":
      return "bg-amber-100 text-amber-700";
    case "견적 검토 중":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-600";
  }
}

function formatKRW(value: number) {
  return new Intl.NumberFormat("ko-KR").format(value / 10000) + "만";
}

// --- Custom tooltip for chart ---

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg">
      <p className="mb-2 text-sm font-semibold text-gray-900">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2 text-xs">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-gray-500">{entry.name}:</span>
          <span className="font-medium text-gray-900">
            {new Intl.NumberFormat("ko-KR").format(entry.value)}원
          </span>
        </div>
      ))}
    </div>
  );
}

// --- Dashboard Page Component ---

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsCards.map((card) => (
          <Card key={card.title} className="gap-0 py-0 border-gray-200 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>
                  <p className="text-2xl font-bold tracking-tight text-gray-900">
                    {card.value}
                  </p>
                  <div className="flex items-center gap-1.5">
                    {card.changeType === "up" ? (
                      <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="h-3.5 w-3.5 text-emerald-500" />
                    )}
                    <span className="text-xs font-medium text-emerald-600">
                      {card.change}
                    </span>
                    <span className="text-xs text-gray-400">
                      {card.description}
                    </span>
                  </div>
                </div>
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-lg ${card.iconBg}`}
                >
                  <card.icon className={`h-5 w-5 ${card.iconColor}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Middle row: Recent Quotes + Upcoming Events */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Quotes Table */}
        <Card className="xl:col-span-2 border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">최근 견적</CardTitle>
                <CardDescription className="text-xs text-gray-500">
                  최근 등록된 견적 목록입니다
                </CardDescription>
              </div>
              <Badge variant="outline" className="text-xs border-gray-200 text-gray-500">
                총 24건
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-gray-100">
                  <TableHead className="pl-6 text-xs text-gray-500 font-medium">
                    견적번호
                  </TableHead>
                  <TableHead className="text-xs text-gray-500 font-medium">
                    고객사
                  </TableHead>
                  <TableHead className="text-xs text-gray-500 font-medium">
                    여행지
                  </TableHead>
                  <TableHead className="text-xs text-gray-500 font-medium text-center">
                    인원
                  </TableHead>
                  <TableHead className="text-xs text-gray-500 font-medium">
                    출발일
                  </TableHead>
                  <TableHead className="text-xs text-gray-500 font-medium text-right">
                    판매가
                  </TableHead>
                  <TableHead className="pr-6 text-xs text-gray-500 font-medium text-center">
                    상태
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentQuotes.map((quote) => (
                  <TableRow
                    key={quote.id}
                    className="cursor-pointer border-gray-50 hover:bg-gray-50/50"
                  >
                    <TableCell className="pl-6 text-sm font-mono text-[#1e40af]">
                      {quote.id}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-gray-900">
                      {quote.client}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {quote.destination}
                    </TableCell>
                    <TableCell className="text-sm text-gray-600 text-center">
                      {quote.pax}명
                    </TableCell>
                    <TableCell className="text-sm text-gray-600">
                      {quote.travelDate}
                    </TableCell>
                    <TableCell className="text-sm font-medium text-gray-900 text-right">
                      {quote.totalPrice}
                    </TableCell>
                    <TableCell className="pr-6 text-center">
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-medium border ${getStatusBadgeColor(
                          quote.status
                        )}`}
                      >
                        {quote.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Upcoming Events */}
        <Card className="border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">다가오는 행사</CardTitle>
            <CardDescription className="text-xs text-gray-500">
              향후 예정된 행사 일정
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingEvents.map((event) => (
                <div
                  key={event.id}
                  className="group rounded-lg border border-gray-100 p-3 transition-all hover:border-gray-200 hover:shadow-sm"
                >
                  <div className="mb-2 flex items-start justify-between">
                    <h4 className="text-sm font-medium text-gray-900 leading-tight">
                      {event.title}
                    </h4>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <CalendarCheck className="h-3 w-3 text-gray-400" />
                      {event.date}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <MapPin className="h-3 w-3 text-gray-400" />
                      {event.region}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-gray-500">
                      <Users className="h-3 w-3 text-gray-400" />
                      {event.pax}명 | 가이드: {event.guide}
                    </div>
                  </div>
                  <div className="mt-2">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${getEventStatusColor(
                        event.status
                      )}`}
                    >
                      {event.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* P&L Summary Chart */}
      <Card className="border-gray-200 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">손익 요약</CardTitle>
              <CardDescription className="text-xs text-gray-500">
                최근 6개월 매출/비용/수익 추이
              </CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#1e40af]" />
                <span className="text-gray-500">매출</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
                <span className="text-gray-500">비용</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#10b981]" />
                <span className="text-gray-500">수익</span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={pnlData}
                margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#f0f0f0"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#9ca3af" }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#9ca3af" }}
                  tickFormatter={(value) => formatKRW(value)}
                  dx={-10}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="매출"
                  stroke="#1e40af"
                  strokeWidth={2.5}
                  dot={{ fill: "#1e40af", r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "#1e40af", strokeWidth: 2, stroke: "#fff" }}
                />
                <Line
                  type="monotone"
                  dataKey="cost"
                  name="비용"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  dot={{ fill: "#f59e0b", r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "#f59e0b", strokeWidth: 2, stroke: "#fff" }}
                />
                <Line
                  type="monotone"
                  dataKey="profit"
                  name="수익"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ fill: "#10b981", r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
