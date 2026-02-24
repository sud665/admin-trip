"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays,
  Users,
  MapPin,
  ChevronRight,
} from "lucide-react";

type AssignmentStatus = "in_progress" | "upcoming" | "completed";

interface GuideAssignment {
  id: string;
  customerName: string;
  packageName: string;
  startDate: string;
  endDate: string;
  pax: number;
  status: AssignmentStatus;
  notes?: string;
}

const myAssignments: GuideAssignment[] = [
  {
    id: "1",
    customerName: "김민수 외 3명",
    packageName: "치앙마이 5일 패키지",
    startDate: "2026-02-15",
    endDate: "2026-02-19",
    pax: 4,
    status: "in_progress",
    notes: "VIP 고객, 쇼핑 관심도 높음",
  },
  {
    id: "2",
    customerName: "정재원 외 1명",
    packageName: "치앙마이 허니문 5일",
    startDate: "2026-03-01",
    endDate: "2026-03-05",
    pax: 2,
    status: "upcoming",
    notes: "허니문 커플, 프라이빗 투어 선호",
  },
  {
    id: "3",
    customerName: "송민재 외 1명",
    packageName: "치앙마이 사원 투어 4일",
    startDate: "2026-03-10",
    endDate: "2026-03-13",
    pax: 2,
    status: "upcoming",
  },
  {
    id: "4",
    customerName: "박지현 외 1명",
    packageName: "치앙마이 럭셔리 7일",
    startDate: "2026-02-05",
    endDate: "2026-02-11",
    pax: 2,
    status: "completed",
  },
];

const statusConfig: Record<
  AssignmentStatus,
  { label: string; className: string }
> = {
  in_progress: {
    label: "진행중",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  upcoming: {
    label: "예정",
    className: "bg-blue-100 text-blue-800 border-blue-200",
  },
  completed: {
    label: "완료",
    className: "bg-green-100 text-green-800 border-green-200",
  },
};

function formatDateRange(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const sMonth = s.getMonth() + 1;
  const sDay = s.getDate();
  const eMonth = e.getMonth() + 1;
  const eDay = e.getDate();

  if (sMonth === eMonth) {
    return `${sMonth}/${sDay} ~ ${eDay}`;
  }
  return `${sMonth}/${sDay} ~ ${eMonth}/${eDay}`;
}

function getDayCount(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil(
    (e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diff + 1;
}

export default function GuideSchedulePage() {
  // Sort: in_progress first, then upcoming, then completed
  const sortedAssignments = [...myAssignments].sort((a, b) => {
    const order: Record<AssignmentStatus, number> = {
      in_progress: 0,
      upcoming: 1,
      completed: 2,
    };
    return order[a.status] - order[b.status];
  });

  return (
    <div className="space-y-4 p-4">
      <div>
        <h1 className="text-lg font-bold">내 일정</h1>
        <p className="text-sm text-muted-foreground">
          배정된 투어 일정을 확인하세요.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">진행중</p>
            <p className="text-lg font-bold text-yellow-600">
              {myAssignments.filter((a) => a.status === "in_progress").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">예정</p>
            <p className="text-lg font-bold text-blue-600">
              {myAssignments.filter((a) => a.status === "upcoming").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <p className="text-xs text-muted-foreground">완료</p>
            <p className="text-lg font-bold text-green-600">
              {myAssignments.filter((a) => a.status === "completed").length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Assignment Cards */}
      <div className="space-y-3">
        {sortedAssignments.map((assignment) => {
          const config = statusConfig[assignment.status];

          return (
            <Link
              key={assignment.id}
              href={`/guide/assignments/${assignment.id}`}
            >
              <Card className="transition-all active:scale-[0.98] hover:border-primary/50">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <Badge className={config.className}>
                          {config.label}
                        </Badge>
                      </div>
                      <h3 className="font-semibold">
                        {assignment.packageName}
                      </h3>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="size-3.5" />
                          <span>
                            {assignment.customerName} ({assignment.pax}명)
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CalendarDays className="size-3.5" />
                          <span>
                            {formatDateRange(
                              assignment.startDate,
                              assignment.endDate
                            )}{" "}
                            ({getDayCount(assignment.startDate, assignment.endDate)}일)
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="size-3.5" />
                          <span>치앙마이</span>
                        </div>
                      </div>
                      {assignment.notes && (
                        <p className="text-xs text-orange-600 bg-orange-50 rounded px-2 py-1">
                          {assignment.notes}
                        </p>
                      )}
                    </div>
                    <ChevronRight className="size-5 text-muted-foreground mt-1" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
