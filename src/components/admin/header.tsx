"use client";

import { usePathname } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Bell, ChevronRight, Globe } from "lucide-react";
import { useState } from "react";

const pageTitleMap: Record<string, string> = {
  "/admin": "대시보드",
  "/admin/quotes": "견적 관리",
  "/admin/packages": "패키지 관리",
  "/admin/guides": "가이드 관리",
  "/admin/assignments": "가이드 배정",
  "/admin/settlements": "정산 관리",
  "/admin/reports": "손익 리포트",
  "/admin/exchange-rates": "환율 관리",
  "/admin/settings": "설정",
};

export function AdminHeader() {
  const pathname = usePathname();
  const [lang, setLang] = useState<"KO" | "EN">("KO");

  const getPageTitle = () => {
    // Exact match first
    if (pageTitleMap[pathname]) return pageTitleMap[pathname];

    // Check prefix matches for nested routes
    const matchingPath = Object.keys(pageTitleMap)
      .filter((path) => path !== "/admin" && pathname.startsWith(path))
      .sort((a, b) => b.length - a.length)[0];

    return matchingPath ? pageTitleMap[matchingPath] : "대시보드";
  };

  const getBreadcrumbs = () => {
    const segments = pathname.split("/").filter(Boolean);
    const crumbs: { label: string; path: string }[] = [];

    if (segments.length >= 1) {
      crumbs.push({ label: "홈", path: "/admin" });
    }

    if (segments.length >= 2 && segments[1] !== "") {
      const path = `/${segments.slice(0, 2).join("/")}`;
      if (pageTitleMap[path]) {
        crumbs.push({ label: pageTitleMap[path], path });
      }
    }

    return crumbs;
  };

  const breadcrumbs = getBreadcrumbs();

  const toggleLang = () => {
    setLang((prev) => (prev === "KO" ? "EN" : "KO"));
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6">
      {/* Left side: breadcrumbs and page title */}
      <div className="flex flex-col">
        {breadcrumbs.length > 1 && (
          <nav className="flex items-center gap-1 text-xs text-gray-400">
            {breadcrumbs.map((crumb, index) => (
              <span key={crumb.path} className="flex items-center gap-1">
                {index > 0 && <ChevronRight className="h-3 w-3" />}
                <span
                  className={
                    index === breadcrumbs.length - 1
                      ? "text-gray-600"
                      : "text-gray-400"
                  }
                >
                  {crumb.label}
                </span>
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-lg font-semibold text-gray-900">
          {getPageTitle()}
        </h1>
      </div>

      {/* Right side: language toggle, notifications, avatar */}
      <div className="flex items-center gap-2">
        {/* Language toggle */}
        <Button
          variant="outline"
          size="sm"
          onClick={toggleLang}
          className="gap-1.5 text-xs font-medium text-gray-600 border-gray-200"
        >
          <Globe className="h-3.5 w-3.5" />
          {lang}
        </Button>

        {/* Notification bell */}
        <Button
          variant="ghost"
          size="icon"
          className="relative text-gray-500 hover:text-gray-700"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </Button>

        <Separator orientation="vertical" className="mx-1 h-6" />

        {/* User avatar */}
        <div className="flex items-center gap-2">
          <Avatar size="default">
            <AvatarFallback className="bg-[#1e40af]/10 text-[#1e40af] text-xs font-semibold">
              김
            </AvatarFallback>
          </Avatar>
          <div className="hidden md:block">
            <p className="text-sm font-medium text-gray-700">김여행</p>
          </div>
        </div>
      </div>
    </header>
  );
}
