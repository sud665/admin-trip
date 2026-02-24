"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, PlusCircle, History, Globe, User } from "lucide-react";

const navItems = [
  {
    href: "/guide",
    label: "내 일정",
    icon: CalendarDays,
  },
  {
    href: "/guide/settlements/new",
    label: "정산 입력",
    icon: PlusCircle,
  },
  {
    href: "/guide/settlements",
    label: "정산 이력",
    icon: History,
  },
];

export default function GuideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [language, setLanguage] = useState<"ko" | "en">("ko");

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "ko" ? "en" : "ko"));
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-background">
      {/* Top Header */}
      <header className="sticky top-0 z-50 flex items-center justify-between border-b bg-background px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <User className="size-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">김태양 가이드</p>
            <p className="text-xs text-muted-foreground">치앙마이</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={toggleLanguage}>
          <Globe className="mr-1 size-3" />
          {language === "ko" ? "KO" : "EN"}
        </Button>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20">{children}</main>

      {/* Bottom Tab Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 mx-auto max-w-md border-t bg-background">
        <div className="flex items-center justify-around py-2">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/guide" && pathname.startsWith(item.href));
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-3 py-1 text-xs transition-colors ${
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className={`size-5 ${isActive ? "text-primary" : ""}`} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
