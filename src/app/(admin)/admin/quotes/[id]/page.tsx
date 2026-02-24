"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  FileDown,
  Clock,
  User,
  Building2,
  Users,
  CalendarDays,
  Package,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { QuoteStatus, CurrencyCode } from "@/lib/supabase/types";
import { formatCurrency } from "@/lib/currency";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface QuoteDetail {
  id: string;
  quote_number: string;
  client_name: string;
  client_company: string;
  pax: number;
  travel_date: string;
  currency: CurrencyCode;
  status: QuoteStatus;
  created_at: string;
  created_by: string;
  package_name: string;
  package_type: string;
  package_region: string;
  package_duration: number;
  items: QuoteItemDetail[];
  total_cost: number;
  total_price: number;
  margin_rate: number;
  margin_amount: number;
}

interface QuoteItemDetail {
  id: string;
  item_type: string;
  item_name: string;
  unit_cost: number;
  quantity: number;
  subtotal: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const ITEM_TYPE_MAP: Record<string, string> = {
  accommodation: "숙박",
  transport: "교통",
  meal: "식사",
  activity: "관광",
  shopping: "쇼핑",
  guide_fee: "가이드비",
  entrance_fee: "입장료",
  insurance: "보험",
};

const STATUS_LABEL: Record<QuoteStatus, string> = {
  draft: "초안",
  pending: "승인 대기",
  approved: "승인됨",
  rejected: "반려",
};

const STATUS_STYLE: Record<QuoteStatus, string> = {
  draft: "bg-gray-100 text-gray-700 border-gray-200",
  pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
  approved: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
};

// ---------------------------------------------------------------------------
// Sample Data - quote ID "1"
// ---------------------------------------------------------------------------
const SAMPLE_QUOTE: QuoteDetail = {
  id: "1",
  quote_number: "QT-2026-001",
  client_name: "김민수",
  client_company: "삼성전자",
  pax: 15,
  travel_date: "2026-04-10",
  currency: "KRW",
  status: "pending",
  created_at: "2026-02-10",
  created_by: "관리자 (admin@travelops.kr)",
  package_name: "치앙마이 스탠다드 4박6일",
  package_type: "스탠다드",
  package_region: "치앙마이",
  package_duration: 6,
  items: [
    {
      id: "qi-1",
      item_type: "accommodation",
      item_name: "치앙마이 호텔 5박 (디럭스 트윈)",
      unit_cost: 311500,
      quantity: 1,
      subtotal: 311500,
    },
    {
      id: "qi-2",
      item_type: "transport",
      item_name: "공항 픽업/샌딩 + 전용 밴 6일",
      unit_cost: 133500,
      quantity: 1,
      subtotal: 133500,
    },
    {
      id: "qi-3",
      item_type: "meal",
      item_name: "식사 (조식 5회, 중식 4회, 석식 5회)",
      unit_cost: 160200,
      quantity: 1,
      subtotal: 160200,
    },
    {
      id: "qi-4",
      item_type: "activity",
      item_name: "도이수텝 사원 + 코끼리 보호소 투어",
      unit_cost: 106800,
      quantity: 1,
      subtotal: 106800,
    },
    {
      id: "qi-5",
      item_type: "guide_fee",
      item_name: "한국어 전문 가이드 (6일)",
      unit_cost: 71200,
      quantity: 1,
      subtotal: 71200,
    },
    {
      id: "qi-6",
      item_type: "entrance_fee",
      item_name: "관광지 입장료 (도이수텝, 왓체디루앙 등)",
      unit_cost: 44500,
      quantity: 1,
      subtotal: 44500,
    },
    {
      id: "qi-7",
      item_type: "insurance",
      item_name: "여행자 보험 (6일)",
      unit_cost: 35600,
      quantity: 1,
      subtotal: 35600,
    },
    {
      id: "qi-8",
      item_type: "shopping",
      item_name: "야시장 쇼핑 투어",
      unit_cost: 26700,
      quantity: 1,
      subtotal: 26700,
    },
  ],
  total_cost: 13350000,
  total_price: 16020000,
  margin_rate: 20,
  margin_amount: 2670000,
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function QuoteDetailPage() {
  const [quote, setQuote] = useState<QuoteDetail>(SAMPLE_QUOTE);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  const perPersonCost = quote.items.reduce((sum, item) => sum + item.subtotal, 0);

  function handleApprove() {
    setQuote((q) => ({ ...q, status: "approved" }));
    alert("견적이 승인되었습니다.");
  }

  function handleReject() {
    setQuote((q) => ({ ...q, status: "rejected" }));
    setRejectDialogOpen(false);
    setRejectReason("");
    alert("견적이 반려되었습니다.");
  }

  function handleGeneratePDF() {
    alert("PDF 생성이 요청되었습니다. (프로토타입)");
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/quotes">
              <ArrowLeft className="size-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">
                {quote.quote_number}
              </h1>
              <Badge
                variant="outline"
                className={STATUS_STYLE[quote.status]}
              >
                {STATUS_LABEL[quote.status]}
              </Badge>
            </div>
            <p className="text-muted-foreground text-sm mt-0.5">
              작성일: {quote.created_at} / 작성자: {quote.created_by}
            </p>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {(quote.status === "pending" || quote.status === "draft") && (
            <>
              <Button
                variant="outline"
                className="text-green-600 border-green-200 hover:bg-green-50 hover:text-green-700"
                onClick={handleApprove}
              >
                <CheckCircle2 className="size-4" />
                승인
              </Button>
              <Button
                variant="outline"
                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                onClick={() => setRejectDialogOpen(true)}
              >
                <XCircle className="size-4" />
                반려
              </Button>
            </>
          )}
          <Button variant="outline" onClick={handleGeneratePDF}>
            <FileDown className="size-4" />
            PDF 생성
          </Button>
        </div>
      </div>

      {/* Quote Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Client Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">고객 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="flex items-center gap-3">
                <User className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">고객명</p>
                  <p className="font-medium">{quote.client_name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Building2 className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">회사</p>
                  <p className="font-medium">{quote.client_company}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">인원수</p>
                  <p className="font-medium">{quote.pax}명</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <CalendarDays className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">여행일</p>
                  <p className="font-medium">{quote.travel_date}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Package Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">패키지 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              <div className="flex items-center gap-3">
                <Package className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">패키지명</p>
                  <p className="font-medium">{quote.package_name}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-4" />
                <div>
                  <p className="text-xs text-muted-foreground">유형</p>
                  <Badge variant="outline">{quote.package_type}</Badge>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="size-4" />
                <div>
                  <p className="text-xs text-muted-foreground">지역</p>
                  <p className="font-medium">{quote.package_region}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="size-4 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">일수</p>
                  <p className="font-medium">{quote.package_duration}일</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Items Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">견적 항목</CardTitle>
          <CardDescription>
            총 {quote.items.length}개 항목
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px] text-center">#</TableHead>
                <TableHead className="w-[100px]">항목구분</TableHead>
                <TableHead>항목명</TableHead>
                <TableHead className="text-right">단가</TableHead>
                <TableHead className="text-center">수량</TableHead>
                <TableHead className="text-right">소계</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {quote.items.map((item, idx) => (
                <TableRow key={item.id}>
                  <TableCell className="text-center text-muted-foreground">
                    {idx + 1}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {ITEM_TYPE_MAP[item.item_type] ?? item.item_type}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">
                    {item.item_name}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(item.unit_cost, quote.currency)}
                  </TableCell>
                  <TableCell className="text-center">
                    {item.quantity}
                  </TableCell>
                  <TableCell className="text-right font-mono">
                    {formatCurrency(item.subtotal, quote.currency)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={5} className="text-right font-medium">
                  1인 원가 합계
                </TableCell>
                <TableCell className="text-right font-mono font-semibold">
                  {formatCurrency(perPersonCost, quote.currency)}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </CardContent>
      </Card>

      {/* Cost Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">비용 요약</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 max-w-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">1인 원가</span>
              <span className="font-mono">
                {formatCurrency(perPersonCost, quote.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                총 원가 ({quote.pax}명)
              </span>
              <span className="font-mono">
                {formatCurrency(quote.total_cost, quote.currency)}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">마진율</span>
              <span className="font-mono">{quote.margin_rate}%</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-medium">판매가</span>
              <span className="font-mono font-bold text-xl">
                {formatCurrency(quote.total_price, quote.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">마진액</span>
              <span className="font-mono font-medium text-green-600">
                {formatCurrency(quote.margin_amount, quote.currency)}
              </span>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                1인당 판매가
              </span>
              <span className="font-mono font-medium">
                {formatCurrency(
                  Math.round(quote.total_price / quote.pax),
                  quote.currency
                )}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>견적 반려</DialogTitle>
            <DialogDescription>
              반려 사유를 입력해 주세요. 작성자에게 전달됩니다.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2 py-2">
            <Label htmlFor="reject-reason">반려 사유</Label>
            <Input
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="예: 마진율 재검토 필요"
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRejectDialogOpen(false)}
            >
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={handleReject}
              disabled={!rejectReason.trim()}
            >
              반려
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
