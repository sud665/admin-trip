"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  AlertTriangle,
  AlertCircle,
  Check,
  Save,
  Send,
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
  TableFooter,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { PackageType, CurrencyCode } from "@/lib/supabase/types";
import { formatCurrency } from "@/lib/currency";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
type ItemType =
  | "accommodation"
  | "transport"
  | "meal"
  | "activity"
  | "shopping"
  | "guide_fee"
  | "entrance_fee"
  | "insurance";

interface QuoteItemRow {
  id: string;
  item_type: ItemType;
  item_name: string;
  unit_cost: number;
  quantity: number;
}

interface PackageOption {
  id: string;
  name: string;
  type: PackageType;
  region: string;
  duration_days: number;
  margin_rate: number;
  base_cost_krw: number;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const ITEM_TYPE_MAP: Record<ItemType, string> = {
  accommodation: "숙박",
  transport: "교통",
  meal: "식사",
  activity: "관광",
  shopping: "쇼핑",
  guide_fee: "가이드비",
  entrance_fee: "입장료",
  insurance: "보험",
};

const PACKAGE_TYPE_MAP: Record<PackageType, string> = {
  save: "세이브",
  standard: "스탠다드",
  premium: "프리미엄",
  incentive: "인센티브",
};

const STEP_LABELS = [
  "패키지 선택",
  "고객 정보",
  "견적 항목 편집",
  "검토 / 제출",
];

// ---------------------------------------------------------------------------
// Sample packages available for selection
// ---------------------------------------------------------------------------
const PACKAGES: PackageOption[] = [
  {
    id: "pkg-001",
    name: "치앙마이 알뜰 3박5일",
    type: "save",
    region: "치앙마이",
    duration_days: 5,
    margin_rate: 15,
    base_cost_krw: 580000,
  },
  {
    id: "pkg-002",
    name: "치앙마이 스탠다드 4박6일",
    type: "standard",
    region: "치앙마이",
    duration_days: 6,
    margin_rate: 20,
    base_cost_krw: 890000,
  },
  {
    id: "pkg-003",
    name: "치앙마이 프리미엄 5박7일",
    type: "premium",
    region: "치앙마이",
    duration_days: 7,
    margin_rate: 25,
    base_cost_krw: 1450000,
  },
  {
    id: "pkg-004",
    name: "치앙마이 인센티브 단체 3박5일",
    type: "incentive",
    region: "치앙마이",
    duration_days: 5,
    margin_rate: 18,
    base_cost_krw: 720000,
  },
  {
    id: "pkg-005",
    name: "방콕 스탠다드 3박5일",
    type: "standard",
    region: "방콕",
    duration_days: 5,
    margin_rate: 20,
    base_cost_krw: 750000,
  },
  {
    id: "pkg-006",
    name: "방콕 프리미엄 4박6일",
    type: "premium",
    region: "방콕",
    duration_days: 6,
    margin_rate: 28,
    base_cost_krw: 1350000,
  },
  {
    id: "pkg-007",
    name: "라오스 루앙프라방 4박6일",
    type: "standard",
    region: "라오스",
    duration_days: 6,
    margin_rate: 22,
    base_cost_krw: 680000,
  },
  {
    id: "pkg-008",
    name: "다낭 호이안 세이브 3박5일",
    type: "save",
    region: "다낭",
    duration_days: 5,
    margin_rate: 16,
    base_cost_krw: 520000,
  },
];

// ---------------------------------------------------------------------------
// Default items template for a selected package
// ---------------------------------------------------------------------------
function defaultItemsForPackage(pkg: PackageOption): QuoteItemRow[] {
  const base = pkg.base_cost_krw;
  return [
    {
      id: "item-1",
      item_type: "accommodation",
      item_name: `${pkg.region} 호텔 ${pkg.duration_days - 1}박`,
      unit_cost: Math.round(base * 0.35),
      quantity: 1,
    },
    {
      id: "item-2",
      item_type: "transport",
      item_name: "공항 픽업/샌딩 + 전용차량",
      unit_cost: Math.round(base * 0.15),
      quantity: 1,
    },
    {
      id: "item-3",
      item_type: "meal",
      item_name: `식사 (${pkg.duration_days}일분)`,
      unit_cost: Math.round(base * 0.18),
      quantity: 1,
    },
    {
      id: "item-4",
      item_type: "activity",
      item_name: "현지 관광 투어",
      unit_cost: Math.round(base * 0.12),
      quantity: 1,
    },
    {
      id: "item-5",
      item_type: "guide_fee",
      item_name: "한국어 가이드 비용",
      unit_cost: Math.round(base * 0.08),
      quantity: 1,
    },
    {
      id: "item-6",
      item_type: "entrance_fee",
      item_name: "관광지 입장료",
      unit_cost: Math.round(base * 0.05),
      quantity: 1,
    },
    {
      id: "item-7",
      item_type: "insurance",
      item_name: "여행자 보험",
      unit_cost: Math.round(base * 0.04),
      quantity: 1,
    },
    {
      id: "item-8",
      item_type: "shopping",
      item_name: "쇼핑 투어 비용",
      unit_cost: Math.round(base * 0.03),
      quantity: 1,
    },
  ];
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function NewQuotePage() {
  // Step state
  const [step, setStep] = useState(0);

  // Step 0 - Package selection
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");

  // Step 1 - Client info
  const [clientName, setClientName] = useState("");
  const [clientCompany, setClientCompany] = useState("");
  const [pax, setPax] = useState(10);
  const [travelDate, setTravelDate] = useState("2026-04-15");
  const [currency, setCurrency] = useState<CurrencyCode>("KRW");

  // Step 2 - Items
  const [items, setItems] = useState<QuoteItemRow[]>([]);
  const [marginRateOverride, setMarginRateOverride] = useState<number | null>(
    null
  );

  // Derived
  const selectedPackage = PACKAGES.find((p) => p.id === selectedPackageId);
  const marginRate =
    marginRateOverride ?? selectedPackage?.margin_rate ?? 20;

  // Calculations
  const calculations = useMemo(() => {
    const perPersonCost = items.reduce(
      (sum, item) => sum + item.unit_cost * item.quantity,
      0
    );
    const totalCost = perPersonCost * pax;
    const sellingPrice = Math.round(totalCost * (1 + marginRate / 100));
    const marginAmount = sellingPrice - totalCost;
    const actualMarginRate =
      sellingPrice > 0
        ? ((marginAmount / sellingPrice) * 100).toFixed(1)
        : "0.0";

    return {
      perPersonCost,
      totalCost,
      sellingPrice,
      marginAmount,
      actualMarginRate: Number(actualMarginRate),
    };
  }, [items, pax, marginRate]);

  // -- Handlers --
  function handleSelectPackage(pkgId: string) {
    setSelectedPackageId(pkgId);
    const pkg = PACKAGES.find((p) => p.id === pkgId);
    if (pkg) {
      setItems(defaultItemsForPackage(pkg));
      setMarginRateOverride(null);
    }
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      {
        id: `item-new-${Date.now()}`,
        item_type: "activity",
        item_name: "",
        unit_cost: 0,
        quantity: 1,
      },
    ]);
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function updateItem(id: string, field: keyof QuoteItemRow, value: string | number) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  }

  function canGoNext(): boolean {
    switch (step) {
      case 0:
        return !!selectedPackageId;
      case 1:
        return !!clientName.trim() && pax > 0 && !!travelDate;
      case 2:
        return items.length > 0 && items.every((i) => i.item_name.trim());
      default:
        return false;
    }
  }

  // -- Validation warnings --
  const warnings: Array<{ type: "error" | "warning"; message: string }> = [];

  if (step >= 2) {
    if (items.length === 0) {
      warnings.push({ type: "error", message: "최소 1개 이상의 항목이 필요합니다." });
    }
    items.forEach((item, idx) => {
      if (!item.item_name.trim()) {
        warnings.push({
          type: "error",
          message: `${idx + 1}번째 항목의 이름이 비어있습니다.`,
        });
      }
      if (item.unit_cost <= 0) {
        warnings.push({
          type: "warning",
          message: `${idx + 1}번째 항목 "${item.item_name || "(미입력)"}"의 단가가 0 이하입니다.`,
        });
      }
    });
    if (calculations.marginAmount < 0) {
      warnings.push({
        type: "warning",
        message: "마진이 음수입니다. 판매가가 원가보다 낮습니다.",
      });
    }
  }

  const hasErrors = warnings.some((w) => w.type === "error");

  // -- Submit --
  function handleSubmit(asDraft: boolean) {
    alert(
      asDraft
        ? "견적이 초안으로 저장되었습니다."
        : "견적이 승인 요청되었습니다."
    );
  }

  // ---------------------------------------------------------------------------
  // Render helpers
  // ---------------------------------------------------------------------------
  function renderStepIndicator() {
    return (
      <div className="flex items-center gap-2 mb-6">
        {STEP_LABELS.map((label, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <button
              onClick={() => {
                if (idx < step) setStep(idx);
              }}
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                idx === step
                  ? "bg-primary text-primary-foreground"
                  : idx < step
                    ? "bg-primary/10 text-primary cursor-pointer hover:bg-primary/20"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              <span className="flex items-center justify-center size-5 rounded-full bg-white/20 text-xs font-bold">
                {idx < step ? (
                  <Check className="size-3" />
                ) : (
                  idx + 1
                )}
              </span>
              <span className="hidden sm:inline">{label}</span>
            </button>
            {idx < STEP_LABELS.length - 1 && (
              <div className="w-6 h-px bg-border" />
            )}
          </div>
        ))}
      </div>
    );
  }

  function renderStep0() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>패키지 선택</CardTitle>
          <CardDescription>
            견적의 기반이 될 여행 패키지를 선택하세요. 항목은 나중에 수정할 수
            있습니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                onClick={() => handleSelectPackage(pkg.id)}
                className={`flex items-center justify-between rounded-lg border p-4 cursor-pointer transition-colors ${
                  selectedPackageId === pkg.id
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{pkg.name}</p>
                      <Badge variant="outline" className="text-xs">
                        {PACKAGE_TYPE_MAP[pkg.type]}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {pkg.region} / {pkg.duration_days}일 / 기본 마진{" "}
                      {pkg.margin_rate}%
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm font-medium">
                    {formatCurrency(pkg.base_cost_krw, "KRW")}
                  </p>
                  <p className="text-xs text-muted-foreground">1인 원가</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  function renderStep1() {
    return (
      <Card>
        <CardHeader>
          <CardTitle>고객 정보</CardTitle>
          <CardDescription>
            견적 대상 고객의 정보를 입력하세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 max-w-lg">
            <div className="grid gap-1.5">
              <Label htmlFor="client-name">
                고객명 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="client-name"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="예: 김민수"
              />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="client-company">고객 회사</Label>
              <Input
                id="client-company"
                value={clientCompany}
                onChange={(e) => setClientCompany(e.target.value)}
                placeholder="예: 삼성전자"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="pax">
                  인원수 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="pax"
                  type="number"
                  min={1}
                  value={pax}
                  onChange={(e) => setPax(Number(e.target.value))}
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="travel-date">
                  여행일 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="travel-date"
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>통화</Label>
              <Select
                value={currency}
                onValueChange={(v) => setCurrency(v as CurrencyCode)}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="KRW">KRW (한국 원)</SelectItem>
                  <SelectItem value="THB">THB (태국 바트)</SelectItem>
                  <SelectItem value="VND">VND (베트남 동)</SelectItem>
                  <SelectItem value="LAK">LAK (라오스 킵)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  function renderStep2() {
    return (
      <div className="space-y-6">
        {/* Items Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>견적 항목 편집</CardTitle>
                <CardDescription>
                  항목을 추가, 수정, 삭제하여 견적을 구성하세요.
                </CardDescription>
              </div>
              <Button onClick={addItem} variant="outline" size="sm">
                <Plus className="size-4" />
                항목 추가
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[140px]">항목구분</TableHead>
                  <TableHead>항목명</TableHead>
                  <TableHead className="text-right w-[140px]">단가</TableHead>
                  <TableHead className="text-center w-[80px]">수량</TableHead>
                  <TableHead className="text-right w-[140px]">소계</TableHead>
                  <TableHead className="w-[50px]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Select
                        value={item.item_type}
                        onValueChange={(v) =>
                          updateItem(item.id, "item_type", v)
                        }
                      >
                        <SelectTrigger className="w-full" size="sm">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(ITEM_TYPE_MAP).map(([key, label]) => (
                            <SelectItem key={key} value={key}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Input
                        value={item.item_name}
                        onChange={(e) =>
                          updateItem(item.id, "item_name", e.target.value)
                        }
                        placeholder="항목명 입력"
                        className="h-8"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Input
                        type="number"
                        min={0}
                        value={item.unit_cost}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "unit_cost",
                            Number(e.target.value)
                          )
                        }
                        className="h-8 text-right"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <Input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(
                            item.id,
                            "quantity",
                            Number(e.target.value)
                          )
                        }
                        className="h-8 text-center w-[70px] mx-auto"
                      />
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {formatCurrency(
                        item.unit_cost * item.quantity,
                        currency
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => removeItem(item.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              <TableFooter>
                <TableRow>
                  <TableCell colSpan={4} className="text-right font-medium">
                    1인 원가 합계
                  </TableCell>
                  <TableCell className="text-right font-mono font-semibold">
                    {formatCurrency(calculations.perPersonCost, currency)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            </Table>
          </CardContent>
        </Card>

        {/* Cost Summary */}
        <Card>
          <CardHeader>
            <CardTitle>원가 계산</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 max-w-md">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">1인 원가</span>
                <span className="font-mono font-medium">
                  {formatCurrency(calculations.perPersonCost, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  총 원가 ({pax}명)
                </span>
                <span className="font-mono font-medium">
                  {formatCurrency(calculations.totalCost, currency)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm text-muted-foreground">마진율</span>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={-100}
                    max={100}
                    value={marginRate}
                    onChange={(e) =>
                      setMarginRateOverride(Number(e.target.value))
                    }
                    className="h-8 w-[80px] text-right"
                  />
                  <span className="text-sm">%</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">판매가</span>
                <span className="font-mono font-bold text-lg">
                  {formatCurrency(calculations.sellingPrice, currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">마진액</span>
                <span
                  className={`font-mono font-medium ${
                    calculations.marginAmount < 0
                      ? "text-destructive"
                      : "text-green-600"
                  }`}
                >
                  {formatCurrency(calculations.marginAmount, currency)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Validation Warnings */}
        {warnings.length > 0 && (
          <Card className="border-yellow-200">
            <CardContent className="pt-4">
              <div className="space-y-2">
                {warnings.map((w, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2 text-sm ${
                      w.type === "error"
                        ? "text-destructive"
                        : "text-yellow-700"
                    }`}
                  >
                    {w.type === "error" ? (
                      <AlertCircle className="size-4 mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                    )}
                    <span>{w.message}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  function renderStep3() {
    return (
      <div className="space-y-6">
        {/* Review: Package */}
        <Card>
          <CardHeader>
            <CardTitle>선택 패키지</CardTitle>
          </CardHeader>
          <CardContent>
            {selectedPackage && (
              <div className="flex items-center gap-4">
                <div>
                  <p className="font-medium">{selectedPackage.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedPackage.region} /{" "}
                    {PACKAGE_TYPE_MAP[selectedPackage.type]} /{" "}
                    {selectedPackage.duration_days}일
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Review: Client */}
        <Card>
          <CardHeader>
            <CardTitle>고객 정보</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">고객명</p>
                <p className="font-medium">{clientName}</p>
              </div>
              <div>
                <p className="text-muted-foreground">회사</p>
                <p className="font-medium">{clientCompany || "-"}</p>
              </div>
              <div>
                <p className="text-muted-foreground">인원수</p>
                <p className="font-medium">{pax}명</p>
              </div>
              <div>
                <p className="text-muted-foreground">여행일</p>
                <p className="font-medium">{travelDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Review: Items */}
        <Card>
          <CardHeader>
            <CardTitle>견적 항목</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>항목구분</TableHead>
                  <TableHead>항목명</TableHead>
                  <TableHead className="text-right">단가</TableHead>
                  <TableHead className="text-center">수량</TableHead>
                  <TableHead className="text-right">소계</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <Badge variant="outline">
                        {ITEM_TYPE_MAP[item.item_type]}
                      </Badge>
                    </TableCell>
                    <TableCell>{item.item_name}</TableCell>
                    <TableCell className="text-right font-mono">
                      {formatCurrency(item.unit_cost, currency)}
                    </TableCell>
                    <TableCell className="text-center">
                      {item.quantity}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {formatCurrency(
                        item.unit_cost * item.quantity,
                        currency
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Review: Cost Summary */}
        <Card>
          <CardHeader>
            <CardTitle>비용 요약</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 max-w-md">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">1인 원가</span>
                <span className="font-mono">
                  {formatCurrency(calculations.perPersonCost, currency)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  총 원가 ({pax}명)
                </span>
                <span className="font-mono">
                  {formatCurrency(calculations.totalCost, currency)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">마진율</span>
                <span className="font-mono">{marginRate}%</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="font-medium">판매가</span>
                <span className="font-mono font-bold text-lg">
                  {formatCurrency(calculations.sellingPrice, currency)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">마진액</span>
                <span
                  className={`font-mono font-medium ${
                    calculations.marginAmount < 0
                      ? "text-destructive"
                      : "text-green-600"
                  }`}
                >
                  {formatCurrency(calculations.marginAmount, currency)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Validation Warnings */}
        {warnings.length > 0 && (
          <Card className="border-yellow-200">
            <CardContent className="pt-4">
              <div className="space-y-2">
                {warnings.map((w, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-2 text-sm ${
                      w.type === "error"
                        ? "text-destructive"
                        : "text-yellow-700"
                    }`}
                  >
                    {w.type === "error" ? (
                      <AlertCircle className="size-4 mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle className="size-4 mt-0.5 shrink-0" />
                    )}
                    <span>{w.message}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Submit buttons */}
        <div className="flex items-center gap-3 justify-end">
          <Button
            variant="outline"
            onClick={() => handleSubmit(true)}
            disabled={hasErrors}
          >
            <Save className="size-4" />
            초안 저장
          </Button>
          <Button onClick={() => handleSubmit(false)} disabled={hasErrors}>
            <Send className="size-4" />
            승인 요청
          </Button>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/quotes">
            <ArrowLeft className="size-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">새 견적 작성</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            패키지를 선택하고 견적 항목을 구성하세요.
          </p>
        </div>
      </div>

      {/* Step indicator */}
      {renderStepIndicator()}

      {/* Current step content */}
      {step === 0 && renderStep0()}
      {step === 1 && renderStep1()}
      {step === 2 && renderStep2()}
      {step === 3 && renderStep3()}

      {/* Navigation */}
      {step < 3 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            onClick={() => setStep((s) => s - 1)}
            disabled={step === 0}
          >
            <ArrowLeft className="size-4" />
            이전
          </Button>
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canGoNext()}>
            다음
            <ArrowRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
