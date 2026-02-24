"use client";

import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  Package,
  Search,
  Filter,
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { PackageType } from "@/lib/supabase/types";
import { formatCurrency } from "@/lib/currency";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface PackageData {
  id: string;
  name: string;
  type: PackageType;
  region: string;
  duration_days: number;
  margin_rate: number;
  base_cost_krw: number;
  base_cost_thb: number;
  description: string;
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------
const PACKAGE_TYPE_MAP: Record<PackageType, string> = {
  save: "세이브",
  standard: "스탠다드",
  premium: "프리미엄",
  incentive: "인센티브",
};

const PACKAGE_TYPE_STYLE: Record<PackageType, string> = {
  save: "bg-slate-100 text-slate-700 border-slate-200",
  standard: "bg-blue-100 text-blue-700 border-blue-200",
  premium: "bg-purple-100 text-purple-700 border-purple-200",
  incentive: "bg-amber-100 text-amber-700 border-amber-200",
};

const REGIONS = ["전체", "치앙마이", "방콕", "라오스", "다낭"];

// ---------------------------------------------------------------------------
// Sample Data
// ---------------------------------------------------------------------------
const INITIAL_PACKAGES: PackageData[] = [
  {
    id: "pkg-001",
    name: "치앙마이 알뜰 3박5일",
    type: "save",
    region: "치앙마이",
    duration_days: 5,
    margin_rate: 15,
    base_cost_krw: 580000,
    base_cost_thb: 15200,
    description: "도이수텝, 올드시티 투어 포함 알뜰 패키지",
  },
  {
    id: "pkg-002",
    name: "치앙마이 스탠다드 4박6일",
    type: "standard",
    region: "치앙마이",
    duration_days: 6,
    margin_rate: 20,
    base_cost_krw: 890000,
    base_cost_thb: 23400,
    description: "코끼리 보호소, 야시장 투어 포함 스탠다드 패키지",
  },
  {
    id: "pkg-003",
    name: "치앙마이 프리미엄 5박7일",
    type: "premium",
    region: "치앙마이",
    duration_days: 7,
    margin_rate: 25,
    base_cost_krw: 1450000,
    base_cost_thb: 38100,
    description: "리조트급 숙박, 프라이빗 투어 포함 프리미엄",
  },
  {
    id: "pkg-004",
    name: "치앙마이 인센티브 단체 3박5일",
    type: "incentive",
    region: "치앙마이",
    duration_days: 5,
    margin_rate: 18,
    base_cost_krw: 720000,
    base_cost_thb: 18900,
    description: "기업 인센티브 단체 전용 패키지 (20인 이상)",
  },
  {
    id: "pkg-005",
    name: "방콕 스탠다드 3박5일",
    type: "standard",
    region: "방콕",
    duration_days: 5,
    margin_rate: 20,
    base_cost_krw: 750000,
    base_cost_thb: 19700,
    description: "왕궁, 왓포, 카오산로드 투어 포함",
  },
  {
    id: "pkg-006",
    name: "방콕 프리미엄 4박6일",
    type: "premium",
    region: "방콕",
    duration_days: 6,
    margin_rate: 28,
    base_cost_krw: 1350000,
    base_cost_thb: 35500,
    description: "5성급 호텔, 미슐랭 식사 포함 프리미엄",
  },
  {
    id: "pkg-007",
    name: "라오스 루앙프라방 4박6일",
    type: "standard",
    region: "라오스",
    duration_days: 6,
    margin_rate: 22,
    base_cost_krw: 680000,
    base_cost_thb: 17900,
    description: "루앙프라방 세계문화유산, 꽝시폭포 투어",
  },
  {
    id: "pkg-008",
    name: "다낭 호이안 세이브 3박5일",
    type: "save",
    region: "다낭",
    duration_days: 5,
    margin_rate: 16,
    base_cost_krw: 520000,
    base_cost_thb: 13700,
    description: "바나힐, 호이안 올드타운 투어 포함 알뜰 패키지",
  },
];

// ---------------------------------------------------------------------------
// Form defaults
// ---------------------------------------------------------------------------
const EMPTY_FORM: Omit<PackageData, "id"> = {
  name: "",
  type: "standard",
  region: "치앙마이",
  duration_days: 5,
  margin_rate: 20,
  base_cost_krw: 0,
  base_cost_thb: 0,
  description: "",
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
export default function PackagesPage() {
  const [packages, setPackages] = useState<PackageData[]>(INITIAL_PACKAGES);
  const [filterType, setFilterType] = useState<string>("all");
  const [filterRegion, setFilterRegion] = useState<string>("전체");
  const [searchQuery, setSearchQuery] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<PackageData | null>(null);
  const [form, setForm] = useState<Omit<PackageData, "id">>(EMPTY_FORM);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingPkg, setDeletingPkg] = useState<PackageData | null>(null);

  // -- Filtering --
  const filtered = packages.filter((pkg) => {
    if (filterType !== "all" && pkg.type !== filterType) return false;
    if (filterRegion !== "전체" && pkg.region !== filterRegion) return false;
    if (
      searchQuery &&
      !pkg.name.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  // -- Handlers --
  function openCreate() {
    setEditingPkg(null);
    setForm(EMPTY_FORM);
    setDialogOpen(true);
  }

  function openEdit(pkg: PackageData) {
    setEditingPkg(pkg);
    setForm({
      name: pkg.name,
      type: pkg.type,
      region: pkg.region,
      duration_days: pkg.duration_days,
      margin_rate: pkg.margin_rate,
      base_cost_krw: pkg.base_cost_krw,
      base_cost_thb: pkg.base_cost_thb,
      description: pkg.description,
    });
    setDialogOpen(true);
  }

  function handleSave() {
    if (editingPkg) {
      setPackages((prev) =>
        prev.map((p) =>
          p.id === editingPkg.id ? { ...p, ...form } : p
        )
      );
    } else {
      const newPkg: PackageData = {
        ...form,
        id: `pkg-${String(Date.now()).slice(-6)}`,
      };
      setPackages((prev) => [...prev, newPkg]);
    }
    setDialogOpen(false);
  }

  function confirmDelete(pkg: PackageData) {
    setDeletingPkg(pkg);
    setDeleteDialogOpen(true);
  }

  function handleDelete() {
    if (deletingPkg) {
      setPackages((prev) => prev.filter((p) => p.id !== deletingPkg.id));
    }
    setDeleteDialogOpen(false);
    setDeletingPkg(null);
  }

  // -- Render --
  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">패키지 관리</h1>
          <p className="text-muted-foreground text-sm mt-1">
            여행 패키지를 생성, 수정, 삭제할 수 있습니다.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          패키지 추가
        </Button>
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
              <Label className="text-xs text-muted-foreground">패키지명 검색</Label>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  placeholder="패키지명으로 검색..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 w-[240px]"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">유형</Label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">전체 유형</SelectItem>
                  <SelectItem value="save">세이브</SelectItem>
                  <SelectItem value="standard">스탠다드</SelectItem>
                  <SelectItem value="premium">프리미엄</SelectItem>
                  <SelectItem value="incentive">인센티브</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-muted-foreground">지역</Label>
              <Select value={filterRegion} onValueChange={setFilterRegion}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {REGIONS.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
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
            <Package className="size-4" />
            패키지 목록
          </CardTitle>
          <CardDescription>
            총 {filtered.length}개 패키지
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>패키지명</TableHead>
                <TableHead>유형</TableHead>
                <TableHead>지역</TableHead>
                <TableHead className="text-center">일수</TableHead>
                <TableHead className="text-right">마진율</TableHead>
                <TableHead className="text-right">KRW 원가</TableHead>
                <TableHead className="text-right">THB 원가</TableHead>
                <TableHead className="text-right">작업</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                    조건에 맞는 패키지가 없습니다.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((pkg) => (
                  <TableRow key={pkg.id}>
                    <TableCell className="font-medium">{pkg.name}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={PACKAGE_TYPE_STYLE[pkg.type]}
                      >
                        {PACKAGE_TYPE_MAP[pkg.type]}
                      </Badge>
                    </TableCell>
                    <TableCell>{pkg.region}</TableCell>
                    <TableCell className="text-center">
                      {pkg.duration_days}일
                    </TableCell>
                    <TableCell className="text-right">
                      {pkg.margin_rate}%
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {formatCurrency(pkg.base_cost_krw, "KRW")}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {formatCurrency(pkg.base_cost_thb, "THB")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => openEdit(pkg)}
                          title="수정"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => confirmDelete(pkg)}
                          title="삭제"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="size-3.5" />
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

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingPkg ? "패키지 수정" : "새 패키지 추가"}
            </DialogTitle>
            <DialogDescription>
              {editingPkg
                ? "패키지 정보를 수정합니다."
                : "새로운 여행 패키지를 생성합니다."}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-2">
            {/* Name */}
            <div className="grid gap-1.5">
              <Label htmlFor="pkg-name">패키지명</Label>
              <Input
                id="pkg-name"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="예: 치앙마이 스탠다드 4박6일"
              />
            </div>

            {/* Type & Region */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label>유형</Label>
                <Select
                  value={form.type}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, type: v as PackageType }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="save">세이브</SelectItem>
                    <SelectItem value="standard">스탠다드</SelectItem>
                    <SelectItem value="premium">프리미엄</SelectItem>
                    <SelectItem value="incentive">인센티브</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-1.5">
                <Label>지역</Label>
                <Select
                  value={form.region}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, region: v }))
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="치앙마이">치앙마이</SelectItem>
                    <SelectItem value="방콕">방콕</SelectItem>
                    <SelectItem value="라오스">라오스</SelectItem>
                    <SelectItem value="다낭">다낭</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Duration & Margin */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-days">일수</Label>
                <Input
                  id="pkg-days"
                  type="number"
                  min={1}
                  value={form.duration_days}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      duration_days: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-margin">마진율 (%)</Label>
                <Input
                  id="pkg-margin"
                  type="number"
                  min={0}
                  max={100}
                  value={form.margin_rate}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      margin_rate: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            {/* Costs */}
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-krw">KRW 원가</Label>
                <Input
                  id="pkg-krw"
                  type="number"
                  min={0}
                  value={form.base_cost_krw}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      base_cost_krw: Number(e.target.value),
                    }))
                  }
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="pkg-thb">THB 원가</Label>
                <Input
                  id="pkg-thb"
                  type="number"
                  min={0}
                  value={form.base_cost_thb}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      base_cost_thb: Number(e.target.value),
                    }))
                  }
                />
              </div>
            </div>

            {/* Description */}
            <div className="grid gap-1.5">
              <Label htmlFor="pkg-desc">설명</Label>
              <Input
                id="pkg-desc"
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                placeholder="패키지에 대한 간단한 설명"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              취소
            </Button>
            <Button onClick={handleSave} disabled={!form.name.trim()}>
              {editingPkg ? "저장" : "추가"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>패키지 삭제</DialogTitle>
            <DialogDescription>
              &ldquo;{deletingPkg?.name}&rdquo; 패키지를 삭제하시겠습니까? 이
              작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              취소
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
