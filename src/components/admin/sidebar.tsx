"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Package,
  Users,
  UserCheck,
  Calculator,
  BarChart3,
  DollarSign,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Plane,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/stores/sidebar-store";

const navItems = [
  {
    label: "대시보드",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "견적 관리",
    href: "/admin/quotes",
    icon: FileText,
  },
  {
    label: "패키지 관리",
    href: "/admin/packages",
    icon: Package,
  },
  {
    label: "가이드 관리",
    href: "/admin/guides",
    icon: Users,
  },
  {
    label: "가이드 배정",
    href: "/admin/assignments",
    icon: UserCheck,
  },
  {
    label: "정산 관리",
    href: "/admin/settlements",
    icon: Calculator,
  },
  {
    label: "손익 리포트",
    href: "/admin/reports",
    icon: BarChart3,
  },
  {
    label: "환율 관리",
    href: "/admin/exchange-rates",
    icon: DollarSign,
  },
  {
    label: "설정",
    href: "/admin/settings",
    icon: Settings,
  },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isCollapsed, toggle } = useSidebarStore();

  const isActive = (href: string) => {
    if (href === "/admin") {
      return pathname === "/admin";
    }
    return pathname.startsWith(href);
  };

  const handleLogout = () => {
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "relative flex h-screen flex-col border-r border-gray-200 bg-white transition-all duration-300",
        isCollapsed ? "w-[72px]" : "w-[260px]"
      )}
    >
      {/* Collapse toggle button */}
      <button
        onClick={toggle}
        className="absolute -right-3 top-20 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm hover:bg-gray-50 transition-colors"
      >
        {isCollapsed ? (
          <ChevronRight className="h-3.5 w-3.5 text-gray-600" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5 text-gray-600" />
        )}
      </button>

      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-gray-100 px-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1e40af]">
          <Plane className="h-5 w-5 text-white" />
        </div>
        {!isCollapsed && (
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-bold tracking-tight text-gray-900">
              TRIP ADMIN
            </span>
            <span className="text-[10px] text-gray-400">
              랜드사 운영 시스템
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150",
                    active
                      ? "bg-[#1e40af]/10 text-[#1e40af]"
                      : "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
                    isCollapsed && "justify-center px-2"
                  )}
                  title={isCollapsed ? item.label : undefined}
                >
                  <item.icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0",
                      active ? "text-[#1e40af]" : "text-gray-400"
                    )}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User info & logout */}
      <div className="border-t border-gray-100 p-3">
        {!isCollapsed ? (
          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-lg px-2 py-2">
              <Avatar size="default">
                <AvatarFallback className="bg-[#1e40af]/10 text-[#1e40af] text-xs font-semibold">
                  김
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 overflow-hidden">
                <p className="truncate text-sm font-medium text-gray-900">
                  김여행
                </p>
                <p className="truncate text-xs text-gray-400">
                  admin@tripadmin.co.kr
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 px-3 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="h-[18px] w-[18px]" />
              로그아웃
            </Button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Avatar size="default">
              <AvatarFallback className="bg-[#1e40af]/10 text-[#1e40af] text-xs font-semibold">
                김
              </AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              size="icon"
              className="text-gray-400 hover:text-red-600 hover:bg-red-50"
              onClick={handleLogout}
              title="로그아웃"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </Button>
          </div>
        )}
      </div>
    </aside>
  );
}
