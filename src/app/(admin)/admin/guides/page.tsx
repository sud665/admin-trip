"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Star, Search, Users, MapPin } from "lucide-react";

const guides = [
  {
    id: "1",
    name: "김태양",
    region: "치앙마이",
    languages: ["한국어", "태국어", "영어"],
    rating: 4.8,
    tourCount: 67,
    shoppingPerformance: 92.5,
    complaints: 1,
  },
  {
    id: "2",
    name: "이하늘",
    region: "치앙마이",
    languages: ["한국어", "태국어"],
    rating: 4.5,
    tourCount: 45,
    shoppingPerformance: 78.3,
    complaints: 0,
  },
  {
    id: "3",
    name: "박별",
    region: "치앙마이",
    languages: ["한국어", "태국어", "영어"],
    rating: 4.2,
    tourCount: 32,
    shoppingPerformance: 65.1,
    complaints: 3,
  },
  {
    id: "4",
    name: "Somchai K.",
    region: "방콕",
    languages: ["태국어", "영어", "한국어"],
    rating: 4.6,
    tourCount: 55,
    shoppingPerformance: 85.0,
    complaints: 1,
  },
  {
    id: "5",
    name: "Kham L.",
    region: "라오스",
    languages: ["라오어", "태국어", "영어"],
    rating: 4.3,
    tourCount: 28,
    shoppingPerformance: 70.2,
    complaints: 0,
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className={`size-4 ${
            i < Math.floor(rating)
              ? "fill-yellow-400 text-yellow-400"
              : i < rating
              ? "fill-yellow-400/50 text-yellow-400"
              : "text-gray-300"
          }`}
        />
      ))}
      <span className="ml-1 text-sm font-medium">{rating}</span>
    </div>
  );
}

export default function GuidesPage() {
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGuides = guides.filter((guide) => {
    const matchesRegion =
      regionFilter === "all" || guide.region === regionFilter;
    const matchesSearch =
      searchQuery === "" ||
      guide.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesSearch;
  });

  const regions = [...new Set(guides.map((g) => g.region))];

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">가이드 관리</h1>
          <p className="text-muted-foreground text-sm">
            등록된 가이드 목록을 관리합니다.
          </p>
        </div>
        <Button>
          <Users className="mr-2 size-4" />
          가이드 등록
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              전체 가이드
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{guides.length}명</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              평균 평점
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(
                guides.reduce((sum, g) => sum + g.rating, 0) / guides.length
              ).toFixed(1)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              담당 지역
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{regions.length}개</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="가이드 이름 검색..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="w-[180px]">
                <MapPin className="mr-2 size-4" />
                <SelectValue placeholder="지역 필터" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체 지역</SelectItem>
                {regions.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>이름</TableHead>
                <TableHead>담당 지역</TableHead>
                <TableHead>구사 언어</TableHead>
                <TableHead>평점</TableHead>
                <TableHead className="text-right">투어 수</TableHead>
                <TableHead className="text-right">쇼핑 성과</TableHead>
                <TableHead className="text-right">컴플레인</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredGuides.map((guide) => (
                <TableRow key={guide.id} className="cursor-pointer">
                  <TableCell>
                    <Link
                      href={`/admin/guides/${guide.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {guide.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{guide.region}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {guide.languages.map((lang) => (
                        <Badge key={lang} variant="secondary" className="text-xs">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <StarRating rating={guide.rating} />
                  </TableCell>
                  <TableCell className="text-right">{guide.tourCount}회</TableCell>
                  <TableCell className="text-right">
                    {guide.shoppingPerformance}%
                  </TableCell>
                  <TableCell className="text-right">
                    {guide.complaints > 0 ? (
                      <Badge variant="destructive">{guide.complaints}건</Badge>
                    ) : (
                      <Badge variant="secondary">0건</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {filteredGuides.length === 0 && (
            <div className="py-8 text-center text-muted-foreground">
              검색 결과가 없습니다.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
