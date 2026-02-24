"use client";

import { use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  CalendarDays,
  Users,
  MapPin,
  FileText,
  AlertTriangle,
  PlusCircle,
} from "lucide-react";

interface AssignmentDetail {
  id: string;
  customerName: string;
  packageName: string;
  startDate: string;
  endDate: string;
  pax: number;
  status: string;
  region: string;
  notes?: string;
  itinerary: { day: number; description: string }[];
  customerPhone: string;
  customerEmail: string;
  specialRequests: string;
}

const assignmentDetails: Record<string, AssignmentDetail> = {
  "1": {
    id: "1",
    customerName: "김민수 외 3명",
    packageName: "치앙마이 5일 패키지",
    startDate: "2026-02-15",
    endDate: "2026-02-19",
    pax: 4,
    status: "진행중",
    region: "치앙마이",
    notes: "VIP 고객, 쇼핑 관심도 높음",
    customerPhone: "010-9876-5432",
    customerEmail: "minsu.kim@example.com",
    specialRequests: "채식 식단 1명, 고소공포증 있는 분 1명",
    itinerary: [
      { day: 1, description: "공항 픽업, 호텔 체크인, 야시장 투어" },
      { day: 2, description: "도이수텝 사원, 쇼핑(라텍스 매장, 보석 매장)" },
      { day: 3, description: "코끼리 보호소, 치앙마이 올드시티 투어" },
      { day: 4, description: "치앙라이 백색사원, 블루템플 일일투어" },
      { day: 5, description: "자유시간, 공항 샌딩" },
    ],
  },
  "2": {
    id: "2",
    customerName: "정재원 외 1명",
    packageName: "치앙마이 허니문 5일",
    startDate: "2026-03-01",
    endDate: "2026-03-05",
    pax: 2,
    status: "예정",
    region: "치앙마이",
    notes: "허니문 커플, 프라이빗 투어 선호",
    customerPhone: "010-1111-2222",
    customerEmail: "jaewon.jung@example.com",
    specialRequests: "로맨틱 디너 1회 포함, 스파 패키지 희망",
    itinerary: [
      { day: 1, description: "공항 VIP 픽업, 리조트 체크인, 웰컴 디너" },
      { day: 2, description: "프라이빗 사원 투어, 쿠킹 클래스" },
      { day: 3, description: "코끼리 보호소, 커플 스파" },
      { day: 4, description: "자유시간, 선셋 디너 크루즈" },
      { day: 5, description: "쇼핑, 공항 샌딩" },
    ],
  },
  "3": {
    id: "3",
    customerName: "송민재 외 1명",
    packageName: "치앙마이 사원 투어 4일",
    startDate: "2026-03-10",
    endDate: "2026-03-13",
    pax: 2,
    status: "예정",
    region: "치앙마이",
    customerPhone: "010-3333-4444",
    customerEmail: "minjae.song@example.com",
    specialRequests: "사진 촬영에 관심이 많은 고객",
    itinerary: [
      { day: 1, description: "공항 픽업, 왓 체디루앙, 왓 프라싱" },
      { day: 2, description: "도이수텝, 왓 우몽, 실버 템플" },
      { day: 3, description: "치앙라이 백색사원, 블루템플, 블랙하우스" },
      { day: 4, description: "자유시간, 공항 샌딩" },
    ],
  },
  "4": {
    id: "4",
    customerName: "박지현 외 1명",
    packageName: "치앙마이 럭셔리 7일",
    startDate: "2026-02-05",
    endDate: "2026-02-11",
    pax: 2,
    status: "완료",
    region: "치앙마이",
    customerPhone: "010-5555-6666",
    customerEmail: "jihyun.park@example.com",
    specialRequests: "럭셔리 호텔 요청, 프라이빗 차량",
    itinerary: [
      { day: 1, description: "VIP 공항 픽업, 5성 호텔 체크인" },
      { day: 2, description: "프라이빗 사원 투어" },
      { day: 3, description: "코끼리 보호소, 스파" },
      { day: 4, description: "쇼핑 투어 (VIP 매장)" },
      { day: 5, description: "치앙라이 일일투어" },
      { day: 6, description: "골프 라운드" },
      { day: 7, description: "자유시간, 공항 샌딩" },
    ],
  },
};

const statusColorMap: Record<string, string> = {
  진행중: "bg-yellow-100 text-yellow-800 border-yellow-200",
  예정: "bg-blue-100 text-blue-800 border-blue-200",
  완료: "bg-green-100 text-green-800 border-green-200",
};

export default function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const assignment = assignmentDetails[id];

  if (!assignment) {
    return (
      <div className="flex items-center justify-center h-96 p-4">
        <p className="text-muted-foreground">배정 정보를 찾을 수 없습니다.</p>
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
        <div className="flex-1">
          <h1 className="text-lg font-bold">{assignment.packageName}</h1>
        </div>
        <Badge className={statusColorMap[assignment.status] || ""}>
          {assignment.status}
        </Badge>
      </div>

      {/* Event Info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">행사 정보</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-muted-foreground">고객</p>
              <p className="text-sm font-medium flex items-center gap-1">
                <Users className="size-3.5" />
                {assignment.customerName}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">인원</p>
              <p className="text-sm font-medium">{assignment.pax}명</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">일정</p>
              <p className="text-sm font-medium flex items-center gap-1">
                <CalendarDays className="size-3.5" />
                {assignment.startDate} ~ {assignment.endDate}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">지역</p>
              <p className="text-sm font-medium flex items-center gap-1">
                <MapPin className="size-3.5" />
                {assignment.region}
              </p>
            </div>
          </div>

          <Separator />

          <div>
            <p className="text-xs text-muted-foreground mb-1">연락처</p>
            <p className="text-sm">{assignment.customerPhone}</p>
            <p className="text-sm text-muted-foreground">
              {assignment.customerEmail}
            </p>
          </div>

          {assignment.specialRequests && (
            <>
              <Separator />
              <div>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <AlertTriangle className="size-3 text-orange-500" />
                  특이사항
                </p>
                <p className="text-sm bg-orange-50 text-orange-800 rounded-md p-2">
                  {assignment.specialRequests}
                </p>
              </div>
            </>
          )}

          {assignment.notes && (
            <div>
              <p className="text-xs text-muted-foreground mb-1">메모</p>
              <p className="text-sm bg-blue-50 text-blue-800 rounded-md p-2">
                {assignment.notes}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Itinerary */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <FileText className="size-4" />
            일정표
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {assignment.itinerary.map((item) => (
              <div key={item.day} className="flex gap-3">
                <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {item.day}
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="text-xs text-muted-foreground">
                    Day {item.day}
                  </p>
                  <p className="text-sm">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Settlement Button */}
      {assignment.status !== "예정" && (
        <Link href="/guide/settlements/new" className="block">
          <Button className="w-full" size="lg">
            <PlusCircle className="mr-2 size-4" />
            정산 입력
          </Button>
        </Link>
      )}
    </div>
  );
}
