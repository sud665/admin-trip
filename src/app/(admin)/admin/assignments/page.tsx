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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Plus,
  Sparkles,
  Star,
  CheckCircle,
  Clock,
  PlayCircle,
} from "lucide-react";

type AssignmentStatus = "assigned" | "in_progress" | "completed";

interface Assignment {
  id: string;
  quote: string;
  guide: string;
  period: string;
  status: AssignmentStatus;
  pax: number;
  region: string;
}

const assignments: Assignment[] = [
  {
    id: "1",
    quote: "치앙마이 5일 패키지 - 김민수 외 3명",
    guide: "김태양",
    period: "2026-02-15 ~ 2026-02-19",
    status: "in_progress",
    pax: 4,
    region: "치앙마이",
  },
  {
    id: "2",
    quote: "방콕+파타야 7일 - 이수진 외 5명",
    guide: "Somchai K.",
    period: "2026-02-20 ~ 2026-02-26",
    status: "assigned",
    pax: 6,
    region: "방콕",
  },
  {
    id: "3",
    quote: "치앙마이 가족 여행 5일 - 한승우 외 3명",
    guide: "이하늘",
    period: "2026-02-10 ~ 2026-02-14",
    status: "completed",
    pax: 4,
    region: "치앙마이",
  },
  {
    id: "4",
    quote: "라오스 문화 탐방 6일 - 장미영 외 2명",
    guide: "Kham L.",
    period: "2026-03-01 ~ 2026-03-06",
    status: "assigned",
    pax: 3,
    region: "라오스",
  },
  {
    id: "5",
    quote: "치앙마이 골프 투어 4일 - 최철호 외 7명",
    guide: "박별",
    period: "2026-01-08 ~ 2026-01-11",
    status: "completed",
    pax: 8,
    region: "치앙마이",
  },
  {
    id: "6",
    quote: "치앙마이 럭셔리 7일 - 박지현 외 1명",
    guide: "김태양",
    period: "2026-02-05 ~ 2026-02-11",
    status: "completed",
    pax: 2,
    region: "치앙마이",
  },
  {
    id: "7",
    quote: "방콕 쇼핑 투어 3일 - 김소라 외 3명",
    guide: "Somchai K.",
    period: "2026-03-10 ~ 2026-03-12",
    status: "assigned",
    pax: 4,
    region: "방콕",
  },
  {
    id: "8",
    quote: "치앙마이+치앙라이 6일 - 이영희 외 5명",
    guide: "이하늘",
    period: "2026-01-20 ~ 2026-01-25",
    status: "completed",
    pax: 6,
    region: "치앙마이",
  },
];

const quotes = [
  "치앙마이 허니문 5일 - 정재원 외 1명",
  "방콕 비즈니스 3일 - 윤상호 외 4명",
  "라오스 트레킹 7일 - 김하은 외 2명",
  "치앙마이 사원 투어 4일 - 송민재 외 1명",
];

const aiRecommendations = [
  {
    guide: "김태양",
    score: 4.52,
    reasons: ["쇼핑 성과 우수", "높은 평점", "풍부한 경험"],
    region: "치앙마이",
    rating: 4.8,
    tourCount: 67,
  },
  {
    guide: "Somchai K.",
    score: 4.15,
    reasons: ["쇼핑 성과 우수", "풍부한 경험"],
    region: "방콕",
    rating: 4.6,
    tourCount: 55,
  },
  {
    guide: "이하늘",
    score: 3.88,
    reasons: ["컴플레인 없음", "높은 평점"],
    region: "치앙마이",
    rating: 4.5,
    tourCount: 45,
  },
];

const statusConfig: Record<
  AssignmentStatus,
  { label: string; className: string; icon: typeof CheckCircle }
> = {
  assigned: {
    label: "배정완료",
    className: "bg-blue-100 text-blue-800 border-blue-200",
    icon: CheckCircle,
  },
  in_progress: {
    label: "진행중",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
    icon: PlayCircle,
  },
  completed: {
    label: "완료",
    className: "bg-green-100 text-green-800 border-green-200",
    icon: Clock,
  },
};

export default function AssignmentsPage() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<string>("");
  const [selectedGuide, setSelectedGuide] = useState<string>("");

  const filteredAssignments = assignments.filter(
    (a) => statusFilter === "all" || a.status === statusFilter
  );

  const statusCounts = {
    assigned: assignments.filter((a) => a.status === "assigned").length,
    in_progress: assignments.filter((a) => a.status === "in_progress").length,
    completed: assignments.filter((a) => a.status === "completed").length,
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">배정 관리</h1>
          <p className="text-muted-foreground text-sm">
            가이드 배정 현황을 관리합니다.
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 size-4" />
              새 배정
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>새 가이드 배정</DialogTitle>
              <DialogDescription>
                견적을 선택하고 AI 추천을 참고하여 가이드를 배정하세요.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-6">
              {/* Quote Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium">행사(견적) 선택</label>
                <Select value={selectedQuote} onValueChange={setSelectedQuote}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="견적을 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    {quotes.map((q) => (
                      <SelectItem key={q} value={q}>
                        {q}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* AI Recommendation Panel */}
              {selectedQuote && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-purple-500" />
                    <span className="text-sm font-medium">AI 추천 가이드</span>
                    <Badge variant="secondary" className="text-xs">
                      자동 분석
                    </Badge>
                  </div>
                  <div className="grid gap-3">
                    {aiRecommendations.map((rec, idx) => (
                      <Card
                        key={rec.guide}
                        className={`cursor-pointer transition-all ${
                          selectedGuide === rec.guide
                            ? "ring-2 ring-primary"
                            : "hover:border-primary/50"
                        }`}
                        onClick={() => setSelectedGuide(rec.guide)}
                      >
                        <CardContent className="flex items-center gap-4 py-3">
                          <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                            {idx + 1}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{rec.guide}</span>
                              <Badge variant="outline" className="text-xs">
                                {rec.region}
                              </Badge>
                            </div>
                            <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Star className="size-3 fill-yellow-400 text-yellow-400" />
                                {rec.rating}
                              </span>
                              <span>{rec.tourCount}회 투어</span>
                            </div>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {rec.reasons.map((reason) => (
                                <Badge
                                  key={reason}
                                  variant="secondary"
                                  className="text-xs"
                                >
                                  {reason}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-primary">
                              {rec.score}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              추천 점수
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              <Separator />

              {/* Manual Guide Selector */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  가이드 직접 선택 (선택사항)
                </label>
                <Select value={selectedGuide} onValueChange={setSelectedGuide}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="가이드를 선택하세요" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="김태양">
                      김태양 (치앙마이)
                    </SelectItem>
                    <SelectItem value="이하늘">
                      이하늘 (치앙마이)
                    </SelectItem>
                    <SelectItem value="박별">박별 (치앙마이)</SelectItem>
                    <SelectItem value="Somchai K.">
                      Somchai K. (방콕)
                    </SelectItem>
                    <SelectItem value="Kham L.">Kham L. (라오스)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                취소
              </Button>
              <Button
                disabled={!selectedQuote || !selectedGuide}
                onClick={() => {
                  setDialogOpen(false);
                  setSelectedQuote("");
                  setSelectedGuide("");
                }}
              >
                배정하기
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status Summary */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              배정완료
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">
              {statusCounts.assigned}건
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              진행중
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {statusCounts.in_progress}건
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              완료
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {statusCounts.completed}건
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assignments Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>배정 목록</CardTitle>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="상태 필터" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">전체</SelectItem>
                <SelectItem value="assigned">배정완료</SelectItem>
                <SelectItem value="in_progress">진행중</SelectItem>
                <SelectItem value="completed">완료</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>행사(견적)</TableHead>
                <TableHead>가이드</TableHead>
                <TableHead>기간</TableHead>
                <TableHead>상태</TableHead>
                <TableHead className="text-right">작업</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAssignments.map((assignment) => {
                const config = statusConfig[assignment.status];
                return (
                  <TableRow key={assignment.id}>
                    <TableCell className="max-w-[300px]">
                      <div className="font-medium">{assignment.quote}</div>
                      <div className="text-xs text-muted-foreground">
                        {assignment.pax}명 | {assignment.region}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {assignment.guide}
                    </TableCell>
                    <TableCell className="text-sm">
                      {assignment.period}
                    </TableCell>
                    <TableCell>
                      <Badge className={config.className}>
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm">
                          상세
                        </Button>
                        {assignment.status === "assigned" && (
                          <Button variant="outline" size="sm">
                            변경
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
