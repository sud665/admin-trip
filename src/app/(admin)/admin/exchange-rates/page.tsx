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
import { Input } from "@/components/ui/input";
import {
  ArrowRightLeft,
  Pencil,
  Clock,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

const currencies = ["KRW", "THB", "VND", "LAK"];

const currencyNames: Record<string, string> = {
  KRW: "한국 원",
  THB: "태국 바트",
  VND: "베트남 동",
  LAK: "라오스 킵",
};

type RateKey = string;

const exchangeRates: Record<RateKey, number> = {
  "KRW/THB": 0.026,
  "KRW/VND": 18.5,
  "KRW/LAK": 15.8,
  "THB/KRW": 38.46,
  "THB/VND": 711.54,
  "THB/LAK": 607.69,
  "VND/KRW": 0.054,
  "VND/THB": 0.0014,
  "VND/LAK": 0.854,
  "LAK/KRW": 0.063,
  "LAK/THB": 0.0016,
  "LAK/VND": 1.171,
};

interface RateHistory {
  id: string;
  pair: string;
  oldRate: number;
  newRate: number;
  changedBy: string;
  changedAt: string;
  direction: "up" | "down";
}

const rateHistory: RateHistory[] = [
  {
    id: "1",
    pair: "KRW/THB",
    oldRate: 0.025,
    newRate: 0.026,
    changedBy: "관리자",
    changedAt: "2026-02-24 09:30",
    direction: "up",
  },
  {
    id: "2",
    pair: "KRW/VND",
    oldRate: 18.2,
    newRate: 18.5,
    changedBy: "관리자",
    changedAt: "2026-02-23 14:15",
    direction: "up",
  },
  {
    id: "3",
    pair: "THB/KRW",
    oldRate: 40.0,
    newRate: 38.46,
    changedBy: "관리자",
    changedAt: "2026-02-23 14:15",
    direction: "down",
  },
  {
    id: "4",
    pair: "KRW/LAK",
    oldRate: 16.2,
    newRate: 15.8,
    changedBy: "관리자",
    changedAt: "2026-02-22 10:00",
    direction: "down",
  },
  {
    id: "5",
    pair: "VND/KRW",
    oldRate: 0.055,
    newRate: 0.054,
    changedBy: "관리자",
    changedAt: "2026-02-21 11:45",
    direction: "down",
  },
  {
    id: "6",
    pair: "THB/VND",
    oldRate: 700.0,
    newRate: 711.54,
    changedBy: "관리자",
    changedAt: "2026-02-20 16:30",
    direction: "up",
  },
  {
    id: "7",
    pair: "LAK/KRW",
    oldRate: 0.062,
    newRate: 0.063,
    changedBy: "관리자",
    changedAt: "2026-02-19 09:00",
    direction: "up",
  },
  {
    id: "8",
    pair: "THB/LAK",
    oldRate: 600.0,
    newRate: 607.69,
    changedBy: "시스템",
    changedAt: "2026-02-18 08:00",
    direction: "up",
  },
];

export default function ExchangeRatesPage() {
  const [rates, setRates] = useState(exchangeRates);
  const [editingPair, setEditingPair] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");

  const handleEdit = (pair: string) => {
    setEditingPair(pair);
    setEditValue(rates[pair]?.toString() || "");
  };

  const handleSave = () => {
    if (editingPair && editValue) {
      setRates((prev) => ({
        ...prev,
        [editingPair]: parseFloat(editValue),
      }));
      setEditingPair(null);
      setEditValue("");
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <ArrowRightLeft className="size-6" />
          환율 관리
        </h1>
        <p className="text-muted-foreground text-sm">
          통화 간 환율을 관리하고 이력을 확인합니다.
        </p>
      </div>

      {/* Exchange Rate Grid */}
      <Card>
        <CardHeader>
          <CardTitle>환율표</CardTitle>
          <CardDescription>
            기준 통화(행) 1단위당 대상 통화(열) 환산 비율
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="border bg-muted/50 p-3 text-left font-medium">
                    기준 / 대상
                  </th>
                  {currencies.map((cur) => (
                    <th
                      key={cur}
                      className="border bg-muted/50 p-3 text-center font-medium"
                    >
                      <div>{cur}</div>
                      <div className="text-xs font-normal text-muted-foreground">
                        {currencyNames[cur]}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {currencies.map((from) => (
                  <tr key={from}>
                    <td className="border bg-muted/50 p-3 font-medium">
                      <div>{from}</div>
                      <div className="text-xs font-normal text-muted-foreground">
                        {currencyNames[from]}
                      </div>
                    </td>
                    {currencies.map((to) => {
                      const pair = `${from}/${to}`;
                      const rate = rates[pair];
                      const isSame = from === to;

                      return (
                        <td
                          key={to}
                          className={`border p-3 text-center ${
                            isSame ? "bg-muted/30" : ""
                          }`}
                        >
                          {isSame ? (
                            <span className="text-muted-foreground">1.000</span>
                          ) : (
                            <div className="flex flex-col items-center gap-1">
                              <span className="font-mono font-medium">
                                {rate?.toFixed(
                                  rate >= 1 ? 2 : rate >= 0.01 ? 3 : 4
                                )}
                              </span>
                              <Button
                                variant="ghost"
                                size="xs"
                                className="h-5 text-xs"
                                onClick={() => handleEdit(pair)}
                              >
                                <Pencil className="mr-1 size-3" />
                                수정
                              </Button>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Rate Change History */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="size-5" />
            환율 변경 이력
          </CardTitle>
          <CardDescription>최근 환율 변경 내역</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>통화 쌍</TableHead>
                <TableHead className="text-right">이전 환율</TableHead>
                <TableHead className="text-right">변경 환율</TableHead>
                <TableHead>변동</TableHead>
                <TableHead>변경자</TableHead>
                <TableHead>변경일시</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rateHistory.map((history) => {
                const change = (
                  ((history.newRate - history.oldRate) / history.oldRate) *
                  100
                ).toFixed(2);
                return (
                  <TableRow key={history.id}>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {history.pair}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {history.oldRate.toFixed(
                        history.oldRate >= 1
                          ? 2
                          : history.oldRate >= 0.01
                          ? 3
                          : 4
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono font-medium">
                      {history.newRate.toFixed(
                        history.newRate >= 1
                          ? 2
                          : history.newRate >= 0.01
                          ? 3
                          : 4
                      )}
                    </TableCell>
                    <TableCell>
                      <div
                        className={`flex items-center gap-1 text-sm ${
                          history.direction === "up"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {history.direction === "up" ? (
                          <TrendingUp className="size-4" />
                        ) : (
                          <TrendingDown className="size-4" />
                        )}
                        {history.direction === "up" ? "+" : ""}
                        {change}%
                      </div>
                    </TableCell>
                    <TableCell>{history.changedBy}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {history.changedAt}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingPair}
        onOpenChange={(open) => {
          if (!open) setEditingPair(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>환율 수정</DialogTitle>
            <DialogDescription>
              {editingPair && (
                <>
                  {editingPair.split("/")[0]} ({currencyNames[editingPair.split("/")[0]]}) 1단위 ={" "}
                  {editingPair.split("/")[1]} ({currencyNames[editingPair.split("/")[1]]})
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">새 환율</label>
              <Input
                type="number"
                step="any"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                placeholder="환율을 입력하세요"
              />
            </div>
            {editingPair && rates[editingPair] && (
              <p className="text-sm text-muted-foreground">
                현재 환율: {rates[editingPair]}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingPair(null)}>
              취소
            </Button>
            <Button onClick={handleSave}>저장</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
