"use client";

import { use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Star,
  ArrowLeft,
  TrendingUp,
  ShoppingBag,
  AlertTriangle,
  CalendarDays,
} from "lucide-react";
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

const guidesData: Record<
  string,
  {
    id: string;
    name: string;
    region: string;
    languages: string[];
    rating: number;
    tourCount: number;
    shoppingPerformance: number;
    complaints: number;
    phone: string;
    email: string;
    joinDate: string;
  }
> = {
  "1": {
    id: "1",
    name: "김태양",
    region: "치앙마이",
    languages: ["한국어", "태국어", "영어"],
    rating: 4.8,
    tourCount: 67,
    shoppingPerformance: 92.5,
    complaints: 1,
    phone: "010-1234-5678",
    email: "taeyang.kim@example.com",
    joinDate: "2022-03-15",
  },
  "2": {
    id: "2",
    name: "이하늘",
    region: "치앙마이",
    languages: ["한국어", "태국어"],
    rating: 4.5,
    tourCount: 45,
    shoppingPerformance: 78.3,
    complaints: 0,
    phone: "010-2345-6789",
    email: "haneul.lee@example.com",
    joinDate: "2023-01-10",
  },
  "3": {
    id: "3",
    name: "박별",
    region: "치앙마이",
    languages: ["한국어", "태국어", "영어"],
    rating: 4.2,
    tourCount: 32,
    shoppingPerformance: 65.1,
    complaints: 3,
    phone: "010-3456-7890",
    email: "byeol.park@example.com",
    joinDate: "2023-06-20",
  },
  "4": {
    id: "4",
    name: "Somchai K.",
    region: "방콕",
    languages: ["태국어", "영어", "한국어"],
    rating: 4.6,
    tourCount: 55,
    shoppingPerformance: 85.0,
    complaints: 1,
    phone: "+66-81-234-5678",
    email: "somchai.k@example.com",
    joinDate: "2022-08-01",
  },
  "5": {
    id: "5",
    name: "Kham L.",
    region: "라오스",
    languages: ["라오어", "태국어", "영어"],
    rating: 4.3,
    tourCount: 28,
    shoppingPerformance: 70.2,
    complaints: 0,
    phone: "+856-20-1234-5678",
    email: "kham.l@example.com",
    joinDate: "2023-09-05",
  },
};

function getMonthlyPerformance(guideId: string) {
  const baseData: Record<string, { tours: number; shopping: number; complaints: number }[]> = {
    "1": [
      { tours: 12, shopping: 8500, complaints: 0 },
      { tours: 10, shopping: 7200, complaints: 0 },
      { tours: 14, shopping: 9800, complaints: 1 },
      { tours: 11, shopping: 8100, complaints: 0 },
      { tours: 9, shopping: 6500, complaints: 0 },
      { tours: 11, shopping: 7800, complaints: 0 },
    ],
    "2": [
      { tours: 8, shopping: 5200, complaints: 0 },
      { tours: 7, shopping: 4800, complaints: 0 },
      { tours: 9, shopping: 6100, complaints: 0 },
      { tours: 6, shopping: 4200, complaints: 0 },
      { tours: 8, shopping: 5600, complaints: 0 },
      { tours: 7, shopping: 5000, complaints: 0 },
    ],
    "3": [
      { tours: 6, shopping: 3200, complaints: 1 },
      { tours: 5, shopping: 2800, complaints: 0 },
      { tours: 7, shopping: 4100, complaints: 1 },
      { tours: 4, shopping: 2400, complaints: 0 },
      { tours: 6, shopping: 3500, complaints: 0 },
      { tours: 4, shopping: 2600, complaints: 1 },
    ],
    "4": [
      { tours: 10, shopping: 7200, complaints: 0 },
      { tours: 9, shopping: 6800, complaints: 1 },
      { tours: 11, shopping: 8200, complaints: 0 },
      { tours: 8, shopping: 6000, complaints: 0 },
      { tours: 9, shopping: 6500, complaints: 0 },
      { tours: 8, shopping: 5800, complaints: 0 },
    ],
    "5": [
      { tours: 5, shopping: 3600, complaints: 0 },
      { tours: 4, shopping: 3200, complaints: 0 },
      { tours: 6, shopping: 4200, complaints: 0 },
      { tours: 5, shopping: 3800, complaints: 0 },
      { tours: 4, shopping: 2800, complaints: 0 },
      { tours: 4, shopping: 3100, complaints: 0 },
    ],
  };

  const months = ["2025-09", "2025-10", "2025-11", "2025-12", "2026-01", "2026-02"];
  const data = baseData[guideId] || baseData["1"];

  return months.map((month, i) => ({
    month,
    투어수: data[i].tours,
    "쇼핑매출(만원)": Math.round(data[i].shopping / 100),
    컴플레인: data[i].complaints,
  }));
}

function getAssignmentHistory(guideId: string) {
  const histories: Record<string, { id: string; event: string; period: string; pax: number; status: string }[]> = {
    "1": [
      { id: "a1", event: "치앙마이 5일 패키지 - 김민수 외 3명", period: "2026-02-15 ~ 2026-02-19", pax: 4, status: "진행중" },
      { id: "a2", event: "치앙마이 럭셔리 7일 - 박지현 외 1명", period: "2026-02-05 ~ 2026-02-11", pax: 2, status: "완료" },
      { id: "a3", event: "치앙마이+치앙라이 6일 - 이영희 외 5명", period: "2026-01-20 ~ 2026-01-25", pax: 6, status: "완료" },
      { id: "a4", event: "치앙마이 골프 투어 4일 - 최철호 외 7명", period: "2026-01-08 ~ 2026-01-11", pax: 8, status: "완료" },
      { id: "a5", event: "치앙마이 허니문 5일 - 정재원 외 1명", period: "2025-12-22 ~ 2025-12-26", pax: 2, status: "완료" },
    ],
    "2": [
      { id: "a6", event: "치앙마이 가족 여행 5일 - 한승우 외 3명", period: "2026-02-10 ~ 2026-02-14", pax: 4, status: "완료" },
      { id: "a7", event: "치앙마이 문화 체험 4일 - 오민정 외 2명", period: "2026-01-25 ~ 2026-01-28", pax: 3, status: "완료" },
      { id: "a8", event: "치앙마이 3일 단기 - 서지훈", period: "2026-01-15 ~ 2026-01-17", pax: 1, status: "완료" },
      { id: "a9", event: "치앙마이 쇼핑 투어 5일 - 김소연 외 4명", period: "2025-12-18 ~ 2025-12-22", pax: 5, status: "완료" },
      { id: "a10", event: "치앙마이 사원 투어 3일 - 이동호 외 1명", period: "2025-12-05 ~ 2025-12-07", pax: 2, status: "완료" },
    ],
  };

  return histories[guideId] || histories["1"];
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-5 ${
            i < Math.floor(rating)
              ? "fill-yellow-400 text-yellow-400"
              : i < rating
              ? "fill-yellow-400/50 text-yellow-400"
              : "text-gray-300"
          }`}
        />
      ))}
      <span className="ml-1 text-lg font-bold">{rating}</span>
    </div>
  );
}

export default function GuideDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const guide = guidesData[id];

  if (!guide) {
    return (
      <div className="flex items-center justify-center h-96">
        <p className="text-muted-foreground">가이드를 찾을 수 없습니다.</p>
      </div>
    );
  }

  const monthlyData = getMonthlyPerformance(id);
  const assignments = getAssignmentHistory(id);

  const statusColor = (status: string) => {
    switch (status) {
      case "진행중":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "완료":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/guides">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="size-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{guide.name}</h1>
          <p className="text-muted-foreground text-sm">
            가이드 상세 정보 및 실적
          </p>
        </div>
      </div>

      {/* Guide Info Card */}
      <Card>
        <CardHeader>
          <CardTitle>기본 정보</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            <div>
              <p className="text-sm text-muted-foreground">이름</p>
              <p className="font-medium">{guide.name}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">담당 지역</p>
              <Badge variant="outline">{guide.region}</Badge>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">구사 언어</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {guide.languages.map((lang) => (
                  <Badge key={lang} variant="secondary" className="text-xs">
                    {lang}
                  </Badge>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">입사일</p>
              <p className="font-medium">{guide.joinDate}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">연락처</p>
              <p className="font-medium">{guide.phone}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">이메일</p>
              <p className="font-medium">{guide.email}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Stats Cards */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Star className="size-4 text-yellow-500" />
              평점
            </CardDescription>
          </CardHeader>
          <CardContent>
            <StarRating rating={guide.rating} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <CalendarDays className="size-4 text-blue-500" />
              투어 수
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{guide.tourCount}회</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <ShoppingBag className="size-4 text-green-500" />
              쇼핑 성과
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {guide.shoppingPerformance}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-red-500" />
              컴플레인
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{guide.complaints}건</div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Performance Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="size-5" />
            월별 실적 추이
          </CardTitle>
          <CardDescription>최근 6개월 실적 데이터</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar
                  yAxisId="left"
                  dataKey="투어수"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="right"
                  dataKey="쇼핑매출(만원)"
                  fill="#22c55e"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  yAxisId="left"
                  dataKey="컴플레인"
                  fill="#ef4444"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Assignment History */}
      <Card>
        <CardHeader>
          <CardTitle>배정 이력</CardTitle>
          <CardDescription>최근 5건의 배정 내역</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>행사명</TableHead>
                <TableHead>기간</TableHead>
                <TableHead className="text-right">인원</TableHead>
                <TableHead>상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((assignment) => (
                <TableRow key={assignment.id}>
                  <TableCell className="font-medium">
                    {assignment.event}
                  </TableCell>
                  <TableCell>{assignment.period}</TableCell>
                  <TableCell className="text-right">
                    {assignment.pax}명
                  </TableCell>
                  <TableCell>
                    <Badge className={statusColor(assignment.status)}>
                      {assignment.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
