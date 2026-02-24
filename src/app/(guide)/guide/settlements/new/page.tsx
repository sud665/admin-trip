"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Plus,
  Trash2,
  ShoppingBag,
  Ticket,
  Receipt,
  Send,
} from "lucide-react";

interface SettlementItem {
  id: string;
  category: string;
  description: string;
  amount: number;
}

const shoppingCategories = [
  "라텍스 매장",
  "보석 매장",
  "실크 매장",
  "실버 매장",
  "가죽 매장",
  "면세점",
  "수공예품 매장",
  "기타",
];

const optionCategories = [
  "코끼리 투어",
  "짚라인",
  "쿠킹 클래스",
  "야시장 투어",
  "스파/마사지",
  "산호섬 투어",
  "알카자 쇼",
  "골프 라운드",
  "프라이빗 투어",
  "기타",
];

const expenseCategories = [
  "교통비",
  "식비",
  "숙박비",
  "입장료",
  "가이드 일당",
  "팁",
  "기타",
];

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("ko-KR").format(amount) + "원";
}

let nextId = 1;

export default function NewSettlementPage() {
  const [shoppingItems, setShoppingItems] = useState<SettlementItem[]>([]);
  const [optionItems, setOptionItems] = useState<SettlementItem[]>([]);
  const [expenseItems, setExpenseItems] = useState<SettlementItem[]>([]);

  const [newCategory, setNewCategory] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newAmount, setNewAmount] = useState("");

  const addItem = (
    type: "shopping" | "option" | "expense",
    categories: string[]
  ) => {
    if (!newCategory || !newAmount) return;

    const item: SettlementItem = {
      id: String(nextId++),
      category: newCategory,
      description: newDescription,
      amount: parseInt(newAmount) || 0,
    };

    switch (type) {
      case "shopping":
        setShoppingItems((prev) => [...prev, item]);
        break;
      case "option":
        setOptionItems((prev) => [...prev, item]);
        break;
      case "expense":
        setExpenseItems((prev) => [...prev, item]);
        break;
    }

    setNewCategory("");
    setNewDescription("");
    setNewAmount("");
  };

  const removeItem = (
    type: "shopping" | "option" | "expense",
    id: string
  ) => {
    switch (type) {
      case "shopping":
        setShoppingItems((prev) => prev.filter((i) => i.id !== id));
        break;
      case "option":
        setOptionItems((prev) => prev.filter((i) => i.id !== id));
        break;
      case "expense":
        setExpenseItems((prev) => prev.filter((i) => i.id !== id));
        break;
    }
  };

  const shoppingTotal = shoppingItems.reduce((s, i) => s + i.amount, 0);
  const optionTotal = optionItems.reduce((s, i) => s + i.amount, 0);
  const expenseTotal = expenseItems.reduce((s, i) => s + i.amount, 0);
  const revenueTotal = shoppingTotal + optionTotal;
  const netTotal = revenueTotal - expenseTotal;

  function ItemForm({
    type,
    categories,
  }: {
    type: "shopping" | "option" | "expense";
    categories: string[];
  }) {
    return (
      <div className="space-y-3 rounded-lg border p-3">
        <div className="space-y-2">
          <Label className="text-xs">카테고리</Label>
          <Select value={newCategory} onValueChange={setNewCategory}>
            <SelectTrigger className="h-9">
              <SelectValue placeholder="선택하세요" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-xs">설명 (선택)</Label>
          <Input
            placeholder="상세 내용"
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="h-9"
          />
        </div>
        <div className="space-y-2">
          <Label className="text-xs">금액 (원)</Label>
          <Input
            type="number"
            placeholder="금액을 입력하세요"
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            className="h-9"
          />
        </div>
        <Button
          size="sm"
          className="w-full"
          onClick={() => addItem(type, categories)}
          disabled={!newCategory || !newAmount}
        >
          <Plus className="mr-1 size-3" />
          항목 추가
        </Button>
      </div>
    );
  }

  function ItemList({
    items,
    type,
  }: {
    items: SettlementItem[];
    type: "shopping" | "option" | "expense";
  }) {
    if (items.length === 0) {
      return (
        <p className="py-4 text-center text-sm text-muted-foreground">
          등록된 항목이 없습니다.
        </p>
      );
    }

    return (
      <div className="space-y-2">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-md bg-muted/50 px-3 py-2"
          >
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  {item.category}
                </Badge>
                {item.description && (
                  <span className="text-xs text-muted-foreground">
                    {item.description}
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-semibold">
                {formatCurrency(item.amount)}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-red-500 hover:text-red-700"
              onClick={() => removeItem(type, item.id)}
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Link href="/guide">
          <Button variant="ghost" size="icon" className="size-8">
            <ArrowLeft className="size-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-lg font-bold">정산 입력</h1>
          <p className="text-xs text-muted-foreground">
            매출과 지출을 입력하세요.
          </p>
        </div>
      </div>

      {/* Running Total */}
      <Card className="bg-muted/30">
        <CardContent className="p-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <p className="text-xs text-muted-foreground">총 매출</p>
              <p className="text-sm font-bold text-green-600">
                {(revenueTotal / 10000).toFixed(0)}만
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">총 지출</p>
              <p className="text-sm font-bold text-red-600">
                {(expenseTotal / 10000).toFixed(0)}만
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">순이익</p>
              <p
                className={`text-sm font-bold ${
                  netTotal >= 0 ? "text-blue-600" : "text-red-600"
                }`}
              >
                {(netTotal / 10000).toFixed(0)}만
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Input Tabs */}
      <Tabs defaultValue="shopping">
        <TabsList className="w-full">
          <TabsTrigger value="shopping" className="flex-1">
            <ShoppingBag className="mr-1 size-3.5" />
            쇼핑 매출
            {shoppingItems.length > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs px-1.5">
                {shoppingItems.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="option" className="flex-1">
            <Ticket className="mr-1 size-3.5" />
            옵션 매출
            {optionItems.length > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs px-1.5">
                {optionItems.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="expense" className="flex-1">
            <Receipt className="mr-1 size-3.5" />
            지출
            {expenseItems.length > 0 && (
              <Badge variant="secondary" className="ml-1 text-xs px-1.5">
                {expenseItems.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Shopping Tab */}
        <TabsContent value="shopping" className="space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <span>쇼핑 매출</span>
                <span className="text-green-600">
                  {formatCurrency(shoppingTotal)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <ItemList items={shoppingItems} type="shopping" />
              <Separator />
              <ItemForm type="shopping" categories={shoppingCategories} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Option Tab */}
        <TabsContent value="option" className="space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <span>옵션 매출</span>
                <span className="text-green-600">
                  {formatCurrency(optionTotal)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <ItemList items={optionItems} type="option" />
              <Separator />
              <ItemForm type="option" categories={optionCategories} />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expense Tab */}
        <TabsContent value="expense" className="space-y-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <span>지출</span>
                <span className="text-red-600">
                  {formatCurrency(expenseTotal)}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <ItemList items={expenseItems} type="expense" />
              <Separator />
              <ItemForm type="expense" categories={expenseCategories} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Submit Button */}
      <Button
        className="w-full"
        size="lg"
        disabled={
          shoppingItems.length === 0 &&
          optionItems.length === 0 &&
          expenseItems.length === 0
        }
      >
        <Send className="mr-2 size-4" />
        정산 제출
      </Button>
    </div>
  );
}
