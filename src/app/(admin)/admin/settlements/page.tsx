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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  DollarSign,
  CheckCircle,
  AlertCircle,
  Clock,
  Eye,
} from "lucide-react";

type SettlementStatus = "pending" | "review" | "approved";

interface Settlement {
  id: string;
  event: string;
  guide: string;
  totalRevenue: number;
  totalExpense: number;
  companyCommission: number;
  guideCommission: number;
  profitLoss: number;
  profitRate: number;
  status: SettlementStatus;
  submittedAt: string;
  items: {
    category: string;
    description: string;
    amount: number;
    type: "revenue" | "expense";
  }[];
}

const settlements: Settlement[] = [
  {
    id: "1",
    event: "치앙마이 5일 패키지 - 김민수 외 3명",
    guide: "김태양",
    totalRevenue: 8500000,
    totalExpense: 4200000,
    companyCommission: 3010000,
    guideCommission: 1290000,
    profitLoss: 3010000,
    profitRate: 35.4,
    status: "pending",
    submittedAt: "2026-02-20",
    items: [
      { category: "쇼핑", description: "라텍스 매장", amount: 3200000, type: "revenue" },
      { category: "쇼핑", description: "보석 매장", amount: 2800000, type: "revenue" },
      { category: "옵션", description: "코끼리 투어", amount: 1500000, type: "revenue" },
      { category: "옵션", description: "야시장 투어", amount: 1000000, type: "revenue" },
      { category: "교통비", description: "차량 렌트 5일", amount: 1200000, type: "expense" },
      { category: "식비", description: "식비 5일", amount: 800000, type: "expense" },
      { category: "숙박비", description: "호텔 4박", amount: 1600000, type: "expense" },
      { category: "입장료", description: "사원 입장료 등", amount: 600000, type: "expense" },
    ],
  },
  {
    id: "2",
    event: "방콕+파타야 7일 - 이수진 외 5명",
    guide: "Somchai K.",
    totalRevenue: 12000000,
    totalExpense: 6800000,
    companyCommission: 3640000,
    guideCommission: 1560000,
    profitLoss: 3640000,
    profitRate: 30.3,
    status: "review",
    submittedAt: "2026-02-18",
    items: [
      { category: "쇼핑", description: "면세점", amount: 5000000, type: "revenue" },
      { category: "쇼핑", description: "가죽 매장", amount: 3500000, type: "revenue" },
      { category: "옵션", description: "알카자 쇼", amount: 2000000, type: "revenue" },
      { category: "옵션", description: "산호섬 투어", amount: 1500000, type: "revenue" },
      { category: "교통비", description: "차량 렌트 7일", amount: 2100000, type: "expense" },
      { category: "식비", description: "식비 7일", amount: 1400000, type: "expense" },
      { category: "숙박비", description: "호텔 6박", amount: 2400000, type: "expense" },
      { category: "입장료", description: "왕궁 등 입장료", amount: 900000, type: "expense" },
    ],
  },
  {
    id: "3",
    event: "치앙마이 가족 여행 5일 - 한승우 외 3명",
    guide: "이하늘",
    totalRevenue: 6200000,
    totalExpense: 3100000,
    companyCommission: 2170000,
    guideCommission: 930000,
    profitLoss: 2170000,
    profitRate: 35.0,
    status: "approved",
    submittedAt: "2026-02-15",
    items: [
      { category: "쇼핑", description: "실버 매장", amount: 2500000, type: "revenue" },
      { category: "쇼핑", description: "라텍스 매장", amount: 1800000, type: "revenue" },
      { category: "옵션", description: "짚라인", amount: 1200000, type: "revenue" },
      { category: "옵션", description: "쿠킹 클래스", amount: 700000, type: "revenue" },
      { category: "교통비", description: "차량 렌트 5일", amount: 1000000, type: "expense" },
      { category: "식비", description: "식비 5일", amount: 700000, type: "expense" },
      { category: "숙박비", description: "호텔 4박", amount: 1000000, type: "expense" },
      { category: "기타", description: "기타 비용", amount: 400000, type: "expense" },
    ],
  },
  {
    id: "4",
    event: "라오스 문화 탐방 6일 - 장미영 외 2명",
    guide: "Kham L.",
    totalRevenue: 4800000,
    totalExpense: 2600000,
    companyCommission: 1540000,
    guideCommission: 660000,
    profitLoss: 1540000,
    profitRate: 32.1,
    status: "pending",
    submittedAt: "2026-02-22",
    items: [
      { category: "쇼핑", description: "실크 매장", amount: 1800000, type: "revenue" },
      { category: "쇼핑", description: "수공예품 매장", amount: 1200000, type: "revenue" },
      { category: "옵션", description: "쿠앙시 폭포", amount: 1000000, type: "revenue" },
      { category: "옵션", description: "코끼리 마을", amount: 800000, type: "revenue" },
      { category: "교통비", description: "차량 렌트 6일", amount: 900000, type: "expense" },
      { category: "식비", description: "식비 6일", amount: 600000, type: "expense" },
      { category: "숙박비", description: "호텔 5박", amount: 800000, type: "expense" },
      { category: "입장료", description: "입장료", amount: 300000, type: "expense" },
    ],
  },
  {
    id: "5",
    event: "치앙마이 골프 투어 4일 - 최철호 외 7명",
    guide: "박별",
    totalRevenue: 15000000,
    totalExpense: 9200000,
    companyCommission: 4060000,
    guideCommission: 1740000,
    profitLoss: 4060000,
    profitRate: 27.1,
    status: "approved",
    submittedAt: "2026-01-15",
    items: [
      { category: "쇼핑", description: "라텍스 매장", amount: 6000000, type: "revenue" },
      { category: "쇼핑", description: "보석 매장", amount: 4000000, type: "revenue" },
      { category: "옵션", description: "골프 라운드 3회", amount: 3500000, type: "revenue" },
      { category: "옵션", description: "마사지", amount: 1500000, type: "revenue" },
      { category: "교통비", description: "차량 렌트 4일", amount: 1600000, type: "expense" },
      { category: "식비", description: "식비 4일", amount: 1200000, type: "expense" },
      { category: "숙박비", description: "리조트 3박", amount: 4800000, type: "expense" },
      { category: "골프", description: "그린피 등", amount: 1600000, type: "expense" },
    ],
  },
  {
    id: "6",
    event: "치앙마이 럭셔리 7일 - 박지현 외 1명",
    guide: "김태양",
    totalRevenue: 9800000,
    totalExpense: 5500000,
    companyCommission: 3010000,
    guideCommission: 1290000,
    profitLoss: 3010000,
    profitRate: 30.7,
    status: "review",
    submittedAt: "2026-02-12",
    items: [
      { category: "쇼핑", description: "보석 매장 VIP", amount: 4500000, type: "revenue" },
      { category: "쇼핑", description: "실크 매장", amount: 2300000, type: "revenue" },
      { category: "옵션", description: "프라이빗 투어", amount: 2000000, type: "revenue" },
      { category: "옵션", description: "스파 패키지", amount: 1000000, type: "revenue" },
      { category: "교통비", description: "프라이빗 차량 7일", amount: 1800000, type: "expense" },
      { category: "식비", description: "파인다이닝 포함", amount: 1500000, type: "expense" },
      { category: "숙박비", description: "5성 호텔 6박", amount: 1800000, type: "expense" },
      { category: "기타", description: "특별 서비스", amount: 400000, type: "expense" },
    ],
  },
];

const statusConfig: Record<
  SettlementStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "정산 대기",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  review: {
    label: "검토중",
    className: "bg-orange-100 text-orange-800 border-orange-200",
  },
  approved: {
    label: "승인완료",
    className: "bg-green-100 text-green-800 border-green-200",
  },
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("ko-KR").format(amount) + "원";
}

export default function SettlementsPage() {
  const [selectedSettlement, setSelectedSettlement] = useState<Settlement | null>(null);

  const totals = {
    revenue: settlements.reduce((sum, s) => sum + s.totalRevenue, 0),
    expense: settlements.reduce((sum, s) => sum + s.totalExpense, 0),
    profit: settlements.reduce((sum, s) => sum + s.profitLoss, 0),
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold">정산 관리</h1>
        <p className="text-muted-foreground text-sm">
          행사별 정산 내역을 관리하고 승인합니다.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <DollarSign className="size-4 text-green-500" />
              총 매출
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-green-600">
              {formatCurrency(totals.revenue)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <DollarSign className="size-4 text-red-500" />
              총 지출
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-600">
              {formatCurrency(totals.expense)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <DollarSign className="size-4 text-blue-500" />
              총 손익
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-blue-600">
              {formatCurrency(totals.profit)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Clock className="size-4 text-yellow-500" />
              승인 대기
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-yellow-600">
              {settlements.filter((s) => s.status !== "approved").length}건
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Settlements Table */}
      <Card>
        <CardHeader>
          <CardTitle>정산 목록</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>행사</TableHead>
                <TableHead>가이드</TableHead>
                <TableHead className="text-right">총매출</TableHead>
                <TableHead className="text-right">총지출</TableHead>
                <TableHead className="text-right">회사커미션</TableHead>
                <TableHead className="text-right">가이드커미션</TableHead>
                <TableHead className="text-right">손익</TableHead>
                <TableHead className="text-right">수익률</TableHead>
                <TableHead>상태</TableHead>
                <TableHead className="text-right">작업</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {settlements.map((settlement) => {
                const config = statusConfig[settlement.status];
                return (
                  <TableRow key={settlement.id}>
                    <TableCell className="max-w-[200px] font-medium">
                      {settlement.event}
                    </TableCell>
                    <TableCell>{settlement.guide}</TableCell>
                    <TableCell className="text-right text-green-600">
                      {formatCurrency(settlement.totalRevenue)}
                    </TableCell>
                    <TableCell className="text-right text-red-600">
                      {formatCurrency(settlement.totalExpense)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(settlement.companyCommission)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(settlement.guideCommission)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(settlement.profitLoss)}
                    </TableCell>
                    <TableCell className="text-right">
                      {settlement.profitRate}%
                    </TableCell>
                    <TableCell>
                      <Badge className={config.className}>
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedSettlement(settlement)}
                      >
                        <Eye className="mr-1 size-3" />
                        상세
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Settlement Detail Dialog */}
      <Dialog
        open={!!selectedSettlement}
        onOpenChange={(open) => {
          if (!open) setSelectedSettlement(null);
        }}
      >
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          {selectedSettlement && (
            <>
              <DialogHeader>
                <DialogTitle>정산 상세</DialogTitle>
                <DialogDescription>
                  {selectedSettlement.event}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                {/* Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">가이드</p>
                    <p className="font-medium">{selectedSettlement.guide}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">제출일</p>
                    <p className="font-medium">
                      {selectedSettlement.submittedAt}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">상태</p>
                    <Badge
                      className={
                        statusConfig[selectedSettlement.status].className
                      }
                    >
                      {statusConfig[selectedSettlement.status].label}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">수익률</p>
                    <p className="font-bold text-primary">
                      {selectedSettlement.profitRate}%
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Revenue Items */}
                <div>
                  <h3 className="mb-2 font-semibold text-green-700">
                    매출 항목
                  </h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>구분</TableHead>
                        <TableHead>내용</TableHead>
                        <TableHead className="text-right">금액</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedSettlement.items
                        .filter((item) => item.type === "revenue")
                        .map((item, idx) => (
                          <TableRow key={idx}>
                            <TableCell>
                              <Badge variant="secondary">{item.category}</Badge>
                            </TableCell>
                            <TableCell>{item.description}</TableCell>
                            <TableCell className="text-right text-green-600">
                              {formatCurrency(item.amount)}
                            </TableCell>
                          </TableRow>
                        ))}
                      <TableRow className="font-bold">
                        <TableCell colSpan={2}>매출 합계</TableCell>
                        <TableCell className="text-right text-green-700">
                          {formatCurrency(selectedSettlement.totalRevenue)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                {/* Expense Items */}
                <div>
                  <h3 className="mb-2 font-semibold text-red-700">
                    지출 항목
                  </h3>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>구분</TableHead>
                        <TableHead>내용</TableHead>
                        <TableHead className="text-right">금액</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedSettlement.items
                        .filter((item) => item.type === "expense")
                        .map((item, idx) => (
                          <TableRow key={idx}>
                            <TableCell>
                              <Badge variant="outline">{item.category}</Badge>
                            </TableCell>
                            <TableCell>{item.description}</TableCell>
                            <TableCell className="text-right text-red-600">
                              {formatCurrency(item.amount)}
                            </TableCell>
                          </TableRow>
                        ))}
                      <TableRow className="font-bold">
                        <TableCell colSpan={2}>지출 합계</TableCell>
                        <TableCell className="text-right text-red-700">
                          {formatCurrency(selectedSettlement.totalExpense)}
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>

                <Separator />

                {/* Final Summary */}
                <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted/50 p-4">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      회사 커미션
                    </p>
                    <p className="text-lg font-bold">
                      {formatCurrency(selectedSettlement.companyCommission)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">
                      가이드 커미션
                    </p>
                    <p className="text-lg font-bold">
                      {formatCurrency(selectedSettlement.guideCommission)}
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">순이익</p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(selectedSettlement.profitLoss)}
                    </p>
                  </div>
                </div>
              </div>

              {selectedSettlement.status !== "approved" && (
                <DialogFooter>
                  <Button
                    variant="destructive"
                    onClick={() => setSelectedSettlement(null)}
                  >
                    <AlertCircle className="mr-1 size-4" />
                    반려
                  </Button>
                  <Button
                    onClick={() => setSelectedSettlement(null)}
                  >
                    <CheckCircle className="mr-1 size-4" />
                    승인
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
