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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Settings,
  Users,
  Percent,
  Globe,
  UserPlus,
  Shield,
  MapPin,
} from "lucide-react";

type UserRole = "admin" | "guide";

interface SystemUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  region?: string;
  status: "active" | "inactive";
  lastLogin: string;
}

const users: SystemUser[] = [
  {
    id: "1",
    name: "관리자",
    email: "admin@tripmanager.com",
    role: "admin",
    status: "active",
    lastLogin: "2026-02-24 09:00",
  },
  {
    id: "2",
    name: "부관리자",
    email: "sub-admin@tripmanager.com",
    role: "admin",
    status: "active",
    lastLogin: "2026-02-23 15:30",
  },
  {
    id: "3",
    name: "김태양",
    email: "taeyang.kim@example.com",
    role: "guide",
    region: "치앙마이",
    status: "active",
    lastLogin: "2026-02-24 08:15",
  },
  {
    id: "4",
    name: "이하늘",
    email: "haneul.lee@example.com",
    role: "guide",
    region: "치앙마이",
    status: "active",
    lastLogin: "2026-02-23 19:45",
  },
  {
    id: "5",
    name: "박별",
    email: "byeol.park@example.com",
    role: "guide",
    region: "치앙마이",
    status: "active",
    lastLogin: "2026-02-22 12:00",
  },
  {
    id: "6",
    name: "Somchai K.",
    email: "somchai.k@example.com",
    role: "guide",
    region: "방콕",
    status: "active",
    lastLogin: "2026-02-24 07:30",
  },
  {
    id: "7",
    name: "Kham L.",
    email: "kham.l@example.com",
    role: "guide",
    region: "라오스",
    status: "inactive",
    lastLogin: "2026-02-15 10:00",
  },
];

interface CommissionSetting {
  category: string;
  companyRate: number;
  guideRate: number;
}

const initialCommissions: CommissionSetting[] = [
  { category: "쇼핑 커미션", companyRate: 70, guideRate: 30 },
  { category: "옵션 커미션", companyRate: 60, guideRate: 40 },
  { category: "특별 투어", companyRate: 65, guideRate: 35 },
  { category: "공항 픽업", companyRate: 50, guideRate: 50 },
];

export default function SettingsPage() {
  const [inviteOpen, setInviteOpen] = useState(false);
  const [commissions, setCommissions] = useState(initialCommissions);
  const [defaultCurrency, setDefaultCurrency] = useState("KRW");
  const [defaultLanguage, setDefaultLanguage] = useState("ko");
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<string>("guide");

  const handleCommissionChange = (
    index: number,
    field: "companyRate" | "guideRate",
    value: string
  ) => {
    const numVal = parseInt(value) || 0;
    setCommissions((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: numVal,
        [field === "companyRate" ? "guideRate" : "companyRate"]: 100 - numVal,
      };
      return updated;
    });
  };

  const roleConfig: Record<
    UserRole,
    { label: string; className: string }
  > = {
    admin: {
      label: "관리자",
      className: "bg-purple-100 text-purple-800 border-purple-200",
    },
    guide: {
      label: "가이드",
      className: "bg-blue-100 text-blue-800 border-blue-200",
    },
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="size-6" />
          설정
        </h1>
        <p className="text-muted-foreground text-sm">
          시스템 설정을 관리합니다.
        </p>
      </div>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">
            <Users className="mr-1 size-4" />
            사용자 관리
          </TabsTrigger>
          <TabsTrigger value="commission">
            <Percent className="mr-1 size-4" />
            커미션 설정
          </TabsTrigger>
          <TabsTrigger value="system">
            <Globe className="mr-1 size-4" />
            시스템 설정
          </TabsTrigger>
        </TabsList>

        {/* User Management Tab */}
        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>사용자 관리</CardTitle>
                  <CardDescription>
                    시스템 사용자를 관리합니다. (관리자 {users.filter((u) => u.role === "admin").length}명, 가이드 {users.filter((u) => u.role === "guide").length}명)
                  </CardDescription>
                </div>
                <Button onClick={() => setInviteOpen(true)}>
                  <UserPlus className="mr-2 size-4" />
                  사용자 초대
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>이름</TableHead>
                    <TableHead>이메일</TableHead>
                    <TableHead>역할</TableHead>
                    <TableHead>담당 지역</TableHead>
                    <TableHead>상태</TableHead>
                    <TableHead>최근 로그인</TableHead>
                    <TableHead className="text-right">작업</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {user.role === "admin" && (
                            <Shield className="size-4 text-purple-500" />
                          )}
                          {user.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {user.email}
                      </TableCell>
                      <TableCell>
                        <Badge className={roleConfig[user.role].className}>
                          {roleConfig[user.role].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {user.region ? (
                          <div className="flex items-center gap-1">
                            <MapPin className="size-3 text-muted-foreground" />
                            {user.region}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {user.status === "active" ? (
                          <Badge className="bg-green-100 text-green-800 border-green-200">
                            활성
                          </Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800 border-gray-200">
                            비활성
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {user.lastLogin}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm">
                          수정
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Commission Settings Tab */}
        <TabsContent value="commission" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>커미션 설정</CardTitle>
              <CardDescription>
                카테고리별 회사/가이드 커미션 비율을 설정합니다. 합계는 항상 100%입니다.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {commissions.map((commission, idx) => (
                  <div key={commission.category}>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium">{commission.category}</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>회사 비율 (%)</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={commission.companyRate}
                            onChange={(e) =>
                              handleCommissionChange(
                                idx,
                                "companyRate",
                                e.target.value
                              )
                            }
                          />
                          <span className="text-muted-foreground">%</span>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>가이드 비율 (%)</Label>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={commission.guideRate}
                            onChange={(e) =>
                              handleCommissionChange(
                                idx,
                                "guideRate",
                                e.target.value
                              )
                            }
                          />
                          <span className="text-muted-foreground">%</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2 h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${commission.companyRate}%` }}
                      />
                    </div>
                    <div className="flex justify-between mt-1 text-xs text-muted-foreground">
                      <span>회사 {commission.companyRate}%</span>
                      <span>가이드 {commission.guideRate}%</span>
                    </div>
                    {idx < commissions.length - 1 && (
                      <Separator className="mt-4" />
                    )}
                  </div>
                ))}
                <div className="flex justify-end pt-4">
                  <Button>변경사항 저장</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Settings Tab */}
        <TabsContent value="system" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>시스템 설정</CardTitle>
              <CardDescription>기본 시스템 설정을 관리합니다.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>기본 통화</Label>
                  <Select
                    value={defaultCurrency}
                    onValueChange={setDefaultCurrency}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KRW">KRW (한국 원)</SelectItem>
                      <SelectItem value="THB">THB (태국 바트)</SelectItem>
                      <SelectItem value="VND">VND (베트남 동)</SelectItem>
                      <SelectItem value="LAK">LAK (라오스 킵)</SelectItem>
                      <SelectItem value="USD">USD (미국 달러)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    모든 금액의 기본 표시 통화입니다.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>기본 언어</Label>
                  <Select
                    value={defaultLanguage}
                    onValueChange={setDefaultLanguage}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ko">한국어</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="th">ภาษาไทย</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    시스템 기본 표시 언어입니다.
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-medium">알림 설정</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="flex items-center justify-between pt-6">
                      <div>
                        <p className="font-medium">정산 알림</p>
                        <p className="text-sm text-muted-foreground">
                          새 정산 제출 시 알림
                        </p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        활성
                      </Badge>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="flex items-center justify-between pt-6">
                      <div>
                        <p className="font-medium">배정 알림</p>
                        <p className="text-sm text-muted-foreground">
                          새 배정 생성 시 알림
                        </p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        활성
                      </Badge>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="flex items-center justify-between pt-6">
                      <div>
                        <p className="font-medium">환율 알림</p>
                        <p className="text-sm text-muted-foreground">
                          환율 5% 이상 변동 시 알림
                        </p>
                      </div>
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        활성
                      </Badge>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="flex items-center justify-between pt-6">
                      <div>
                        <p className="font-medium">컴플레인 알림</p>
                        <p className="text-sm text-muted-foreground">
                          새 컴플레인 접수 시 알림
                        </p>
                      </div>
                      <Badge className="bg-gray-100 text-gray-800 border-gray-200">
                        비활성
                      </Badge>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <Button>설정 저장</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Invite User Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>사용자 초대</DialogTitle>
            <DialogDescription>
              새 사용자를 시스템에 초대합니다.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>이름</Label>
              <Input
                placeholder="이름을 입력하세요"
                value={inviteName}
                onChange={(e) => setInviteName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>이메일</Label>
              <Input
                type="email"
                placeholder="이메일을 입력하세요"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>역할</Label>
              <Select value={inviteRole} onValueChange={setInviteRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">관리자</SelectItem>
                  <SelectItem value="guide">가이드</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>
              취소
            </Button>
            <Button
              onClick={() => {
                setInviteOpen(false);
                setInviteName("");
                setInviteEmail("");
              }}
            >
              초대 발송
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
