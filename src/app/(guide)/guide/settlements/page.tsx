"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DollarSign,
  Calendar,
  TrendingUp,
} from "lucide-react";

type SettlementStatus = "pending" | "review" | "approved" | "rejected";

interface GuideSettlement {
  id: string;
  eventName: string;
  submittedAt: string;
  totalRevenue: number;
  totalExpense: number;
  guideCommission: number;
  status: SettlementStatus;
}

const mySettlements: GuideSettlement[] = [
  {
    id: "1",
    eventName: "치앙마이 5일 패키지 - 김민수 외 3명",
    submittedAt: "2026-02-20",
    totalRevenue: 8500000,
    totalExpense: 4200000,
    guideCommission: 1290000,
    status: "pending",
  },
  {
    id: "2",
    eventName: "치앙마이 럭셔리 7일 - 박지현 외 1명",
    submittedAt: "2026-02-12",
    totalRevenue: 9800000,
    totalExpense: 5500000,
    guideCommission: 1290000,
    status: "review",
  },
  {
    id: "3",
    eventName: "치앙마이+치앙라이 6일 - 이영희 외 5명",
    submittedAt: "2026-01-26",
    totalRevenue: 8800000,
    totalExpense: 4500000,
    guideCommission: 1290000,
    status: "approved",
  },
  {
    id: "4",
    eventName: "치앙마이 골프 투어 4일 - 최철호 외 7명",
    submittedAt: "2026-01-12",
    totalRevenue: 15000000,
    totalExpense: 9200000,
    guideCommission: 1740000,
    status: "approved",
  },
  {
    id: "5",
    eventName: "치앙마이 허니문 5일 - 정재원 외 1명",
    submittedAt: "2025-12-27",
    totalRevenue: 5200000,
    totalExpense: 2800000,
    guideCommission: 720000,
    status: "approved",
  },
];

const statusConfig: Record<
  SettlementStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "대기중",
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
  rejected: {
    label: "반려",
    className: "bg-red-100 text-red-800 border-red-200",
  },
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("ko-KR").format(amount) + "원";
}

export default function GuideSettlementsPage() {
  const totalCommission = mySettlements
    .filter((s) => s.status === "approved")
    .reduce((sum, s) => sum + s.guideCommission, 0);

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-lg font-bold">정산 이력</h1>
        <p className="text-sm text-muted-foreground">
          제출한 정산 내역을 확인하세요.
        </p>
      </div>

      {/* Summary */}
      <Card className="bg-primary text-primary-foreground">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="size-4" />
            <p className="text-sm opacity-90">누적 정산 커미션</p>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(totalCommission)}</p>
          <p className="text-xs opacity-75 mt-1">
            승인 완료된 건 기준 ({mySettlements.filter((s) => s.status === "approved").length}건)
          </p>
        </CardContent>
      </Card>

      {/* Settlement Cards */}
      <div className="space-y-3">
        {mySettlements.map((settlement) => {
          const config = statusConfig[settlement.status];

          return (
            <Card key={settlement.id}>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <h3 className="text-sm font-semibold flex-1 pr-2">
                    {settlement.eventName}
                  </h3>
                  <Badge className={config.className}>{config.label}</Badge>
                </div>

                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Calendar className="size-3" />
                  <span>제출일: {settlement.submittedAt}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/50 p-3">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">매출</p>
                    <p className="text-sm font-semibold text-green-600">
                      {(settlement.totalRevenue / 10000).toFixed(0)}만
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">지출</p>
                    <p className="text-sm font-semibold text-red-600">
                      {(settlement.totalExpense / 10000).toFixed(0)}만
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">커미션</p>
                    <p className="text-sm font-bold text-primary">
                      {(settlement.guideCommission / 10000).toFixed(0)}만
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
