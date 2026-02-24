"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Filter,
  FileText,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { QuoteStatus } from "@/lib/supabase/types";
import { formatCurrency } from "@/lib/currency";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface QuoteRow {
  id: string;
  quote_number: string;
  client_name: string;
  client_company: string;
  package_name: string;
  pax: number;
  travel_date: string;
  total_price: number;
  currency: "KRW";
  status: QuoteStatus;
  created_at: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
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
// Sample Data
// ---------------------------------------------------------------------------
const SAMPLE_QUOTES: QuoteRow[] = [
  {
    id: "1",
    quote_number: "QT-2026-001",
    client_name: "김민수",
    client_company: "삼성전자",
    package_name: "치앙마이 스탠다드 4박6일",
    pax: 15,
    travel_date: "2026-04-10",
    total_price: 16020000,
    currency: "KRW",
    status: "approved",
    created_at: "2026-02-10",
  },
  {
    id: "2",
    quote_number: "QT-2026-002",
    client_name: "이지은",
    client_company: "LG화학",
    package_name: "방콕 프리미엄 4박6일",
    pax: 8,
    travel_date: "2026-05-01",
    total_price: 13824000,
    currency: "KRW",
    status: "pending",
    created_at: "2026-02-12",
  },
  {
    id: "3",
    quote_number: "QT-2026-003",
    client_name: "박준혁",
    client_company: "현대자동차",
    package_name: "치앙마이 인센티브 단체 3박5일",
    pax: 40,
    travel_date: "2026-06-15",
    total_price: 33984000,
    currency: "KRW",
    status: "pending",
    created_at: "2026-02-14",
  },
  {
    id: "4",
    quote_number: "QT-2026-004",
    client_name: "최영희",
    client_company: "SK하이닉스",
    package_name: "치앙마이 프리미엄 5박7일",
    pax: 6,
    travel_date: "2026-03-20",
    total_price: 10875000,
    currency: "KRW",
    status: "approved",
    created_at: "2026-02-01",
  },
  {
    id: "5",
    quote_number: "QT-2026-005",
    client_name: "정서연",
    client_company: "네이버",
    package_name: "다낭 호이안 세이브 3박5일",
    pax: 12,
    travel_date: "2026-04-25",
    total_price: 7238400,
    currency: "KRW",
    status: "draft",
    created_at: "2026-02-18",
  },
  {
    id: "6",
    quote_number: "QT-2026-006",
    client_name: "강태우",
    client_company: "카카오",
    package_name: "라오스 루앙프라방 4박6일",
    pax: 10,
    travel_date: "2026-05-10",
    total_price: 8296000,
    currency: "KRW",
    status: "rejected",
    created_at: "2026-02-05",
  },
  {
    id: "7",
    quote_number: "QT-2026-007",
    client_name: "윤하늘",
    client_company: "포스코",
    package_name: "방콕 스탠다드 3박5일",
    pax: 20,
    travel_date: "2026-07-01",
    total_price: 18000000,
    currency: "KRW",
    status: "draft",
    created_at: "2026-02-20",
  },
  {
    id: "8",
    quote_number: "QT-2026-008",
    client_name: "한소희",
    client_company: "쿠팡",
    package_name: "치앙마이 알뜰 3박5일",
    pax: 25,
    travel_date: "2026-05-20",
    total_price: 16675000,
    currency: "KRW",
    status: "pending",
    created_at: "2026-02-15",
  },
  {
    id: "9",
    quote_number: "QT-2026-009",
    client_name: "오진우",
    client_company: "토스",
    package_name: "치앙마이 스탠다드 4박6일",
    pax: 5,
    travel_date: "2026-03-28",
    total_price: 5340000,
    currency: "KRW",
    status: "approved",
    created_at: "2026-01-28",
  },
  {
    id: "10",
    quote_number: "QT-2026-010",
    client_name: "임수진",
    client_company: "배달의민족",
    package_name: "다낭 호이안 세이브 3박5일",
    pax: 30,
    travel_date: "2026-08-05",
    total_price: 18096000,
    currency: "KRW",
    status: "draft",
    created_at: "2026-02-22",
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function QuotesPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = SAMPLE_QUOTES.filter((q) => {
    if (statusFilter !== "all" && q.status !== statusFilter) return false;
    if (
      searchQuery &&
      !q.client_name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !q.client_company.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  // Summary counts
  const counts: Record<string, number> = {
    all: SAMPLE_QUOTES.length,
    draft: SAMPLE_QUOTES.filter((q) => q.status === "draft").length,
    pending: SAMPLE_QUOTES.filter((q) => q.status === "pending").length,
    approved: SAMPLE_QUOTES.filter((q) => q.status === "approved").length,
    rejected: SAMPLE_QUOTES.filter((q) => q.status === "rejected").length,
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">견적 관리</h1>
          <p className="text-muted-foreground text-sm mt-1">
            견적서를 조회, 생성, 관리할 수 있습니다.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/quotes/new">
            <Plus className="size-4" />
            새 견적
          </Link>
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { key: "all", label: "전체", color: "text-foreground" },
          { key: "draft", label: "초안", color: "text-gray-600" },
          { key: "pending", label: "승인 대기", color: "text-yellow-600" },
          { key: "approved", label: "승인됨", color: "text-green-600" },
          { key: "rejected", label: "반려", color: "text-red-600" },
        ].map((s) => (
          <Card
            key={s.key}
            className={`cursor-pointer transition-shadow hover:shadow-md ${
              statusFilter === s.key ? "ring-2 ring-primary" : ""
            }`}
            onClick={() => setStatusFilter(s.key)}
          >
            <CardContent className="pt-4 pb-4">
              <p className="text-xs text-muted-foreground">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>
                {counts[s.key]}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Filter className="size-4" />
            필터
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">고객명 / 회사 검색</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="고객명 또는 회사명..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 w-[260px]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">상태</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 상태</SelectItem>
                  <SelectItem value="draft">초안</SelectItem>
                  <SelectItem value="pending">승인 대기</SelectItem>
                  <SelectItem value="approved">승인됨</SelectItem>
                  <SelectItem value="rejected">반려</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="size-4" />
            견적 목록
          </CardTitle>
          <CardDescription>총 {filtered.length}건</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>견적번호</TableHead>
                <TableHead>고객명</TableHead>
                <TableHead>패키지</TableHead>
                <TableHead className="text-center">인원</TableHead>
                <TableHead>여행일</TableHead>
                <TableHead className="text-right">판매가</TableHead>
                <TableHead>상태</TableHead>
                <TableHead className="text-right">작업</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-10 text-muted-foreground"
                  >
                    조건에 맞는 견적이 없습니다.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-mono text-xs">
                      {q.quote_number}
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium">{q.client_name}</p>
                        <p className="text-xs text-muted-foreground">
                          {q.client_company}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {q.package_name}
                    </TableCell>
                    <TableCell className="text-center">{q.pax}명</TableCell>
                    <TableCell>{q.travel_date}</TableCell>
                    <TableCell className="text-right font-mono">
                      {formatCurrency(q.total_price, "KRW")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={STATUS_STYLE[q.status]}
                      >
                        {STATUS_LABEL[q.status]}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon-xs" asChild>
                          <Link href={`/admin/quotes/${q.id}`} title="상세보기">
                            <Eye className="size-3.5" />
                          </Link>
                        </Button>
                        <Button variant="ghost" size="icon-xs" asChild>
                          <Link href={`/admin/quotes/${q.id}`} title="수정">
                            <Pencil className="size-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
