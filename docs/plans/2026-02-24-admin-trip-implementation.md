# 동남아 랜드사 통합 운영 시스템 - 구현 계획

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 견적 자동화, 정산 관리, AI 가이드 배정을 포함한 랜드사 통합 운영 시스템 프로토타입 구축

**Architecture:** Next.js 14 App Router를 프론트엔드(관리자 PC웹 + 가이드 모바일웹)로, Supabase를 DB/인증/스토리지로, Python FastAPI를 비즈니스 로직 서버로 사용하는 3-tier 구조. 관리자와 가이드는 route group으로 분리하며, FastAPI가 견적 계산, 정산 분배, AI 추천, PDF 생성을 담당한다.

**Tech Stack:** Next.js 14, shadcn/ui, Tailwind CSS, Zustand, Recharts, next-intl, Python FastAPI, WeasyPrint, Supabase (PostgreSQL + Auth + Storage)

**Design Doc:** `docs/plans/2026-02-24-admin-trip-system-design.md`

---

## Task 1: Next.js 프로젝트 초기화

**Files:**
- Create: `package.json`, `next.config.ts`, `tailwind.config.ts`, `tsconfig.json`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`
- Create: `.env.local.example`
- Create: `.gitignore`

**Step 1: Next.js 프로젝트 생성**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm
```

**Step 2: shadcn/ui 초기화**

```bash
pnpm dlx shadcn@latest init -d
```

**Step 3: 필수 shadcn 컴포넌트 설치**

```bash
pnpm dlx shadcn@latest add button card input label select table tabs badge dialog sheet form toast separator dropdown-menu avatar calendar popover command
```

**Step 4: 추가 의존성 설치**

```bash
pnpm add zustand recharts next-intl @supabase/supabase-js @supabase/ssr date-fns
pnpm add -D @types/node
```

**Step 5: .env.local.example 생성**

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
FASTAPI_URL=http://localhost:8000
```

**Step 6: .gitignore에 추가**

`.env.local`이 포함되어 있는지 확인.

**Step 7: 커밋**

```bash
git add -A && git commit -m "chore: Next.js 프로젝트 초기화 (shadcn/ui, Tailwind, Supabase)"
```

---

## Task 2: Python FastAPI 프로젝트 초기화

**Files:**
- Create: `api/main.py`
- Create: `api/requirements.txt`
- Create: `api/pyproject.toml`
- Create: `api/.env.example`

**Step 1: api 디렉토리 생성 및 requirements.txt 작성**

```
# api/requirements.txt
fastapi==0.115.0
uvicorn[standard]==0.30.0
pydantic==2.9.0
supabase==2.9.0
weasyprint==62.3
python-dotenv==1.0.1
httpx==0.27.0
```

**Step 2: FastAPI 진입점 작성**

```python
# api/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Admin Trip API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    return {"status": "ok"}
```

**Step 3: .env.example 작성**

```env
# api/.env.example
SUPABASE_URL=your-supabase-url
SUPABASE_SERVICE_KEY=your-supabase-service-key
```

**Step 4: 서버 실행 확인**

```bash
cd api && pip install -r requirements.txt && uvicorn main:app --reload
```
`http://localhost:8000/health` → `{"status": "ok"}` 확인

**Step 5: 커밋**

```bash
git add api/ && git commit -m "chore: Python FastAPI 프로젝트 초기화"
```

---

## Task 3: Supabase DB 스키마 및 시드 데이터

**Files:**
- Create: `supabase/schema.sql`
- Create: `supabase/seed.sql`

**Step 1: 전체 DB 스키마 SQL 작성**

```sql
-- supabase/schema.sql

-- Enums
CREATE TYPE user_role AS ENUM ('admin', 'guide');
CREATE TYPE user_language AS ENUM ('ko', 'en');
CREATE TYPE package_type AS ENUM ('save', 'standard', 'premium', 'incentive');
CREATE TYPE currency_code AS ENUM ('KRW', 'THB', 'VND', 'LAK');
CREATE TYPE quote_status AS ENUM ('draft', 'pending', 'approved', 'rejected');
CREATE TYPE assignment_status AS ENUM ('assigned', 'in_progress', 'completed');
CREATE TYPE settlement_status AS ENUM ('pending', 'review', 'approved');
CREATE TYPE media_type AS ENUM ('photo', 'video');

-- Users (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'guide',
    name TEXT NOT NULL,
    language user_language NOT NULL DEFAULT 'ko',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Packages
CREATE TABLE public.packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type package_type NOT NULL,
    region TEXT NOT NULL,
    duration_days INTEGER NOT NULL,
    base_cost JSONB NOT NULL DEFAULT '{}',
    margin_rate DECIMAL(5,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Quotes
CREATE TABLE public.quotes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_id UUID REFERENCES public.packages(id),
    created_by UUID REFERENCES public.users(id),
    client_name TEXT NOT NULL,
    client_company TEXT,
    pax INTEGER NOT NULL CHECK (pax > 0),
    travel_date DATE NOT NULL,
    total_cost DECIMAL(15,2) NOT NULL DEFAULT 0,
    total_price DECIMAL(15,2) NOT NULL DEFAULT 0,
    margin_amount DECIMAL(15,2) NOT NULL DEFAULT 0,
    currency currency_code NOT NULL DEFAULT 'KRW',
    status quote_status NOT NULL DEFAULT 'draft',
    approved_by UUID REFERENCES public.users(id),
    pdf_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Quote Items
CREATE TABLE public.quote_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_id UUID NOT NULL REFERENCES public.quotes(id) ON DELETE CASCADE,
    item_type TEXT NOT NULL,
    item_name TEXT NOT NULL,
    unit_cost DECIMAL(15,2) NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 1,
    currency currency_code NOT NULL DEFAULT 'KRW',
    subtotal DECIMAL(15,2) NOT NULL DEFAULT 0,
    notes TEXT
);

-- Guides
CREATE TABLE public.guides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    region TEXT NOT NULL,
    languages TEXT[] NOT NULL DEFAULT '{}',
    specialties TEXT[] NOT NULL DEFAULT '{}',
    rating DECIMAL(3,2) NOT NULL DEFAULT 0,
    total_tours INTEGER NOT NULL DEFAULT 0,
    shopping_performance DECIMAL(10,2) NOT NULL DEFAULT 0,
    complaint_count INTEGER NOT NULL DEFAULT 0
);

-- Assignments
CREATE TABLE public.assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quote_id UUID NOT NULL REFERENCES public.quotes(id),
    guide_id UUID NOT NULL REFERENCES public.guides(id),
    status assignment_status NOT NULL DEFAULT 'assigned',
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Settlements
CREATE TABLE public.settlements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES public.assignments(id),
    guide_id UUID NOT NULL REFERENCES public.guides(id),
    status settlement_status NOT NULL DEFAULT 'pending',
    total_revenue DECIMAL(15,2) NOT NULL DEFAULT 0,
    total_expense DECIMAL(15,2) NOT NULL DEFAULT 0,
    company_commission DECIMAL(15,2) NOT NULL DEFAULT 0,
    guide_commission DECIMAL(15,2) NOT NULL DEFAULT 0,
    profit DECIMAL(15,2) NOT NULL DEFAULT 0,
    profit_rate DECIMAL(5,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Settlement Items
CREATE TABLE public.settlement_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    settlement_id UUID NOT NULL REFERENCES public.settlements(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency currency_code NOT NULL DEFAULT 'KRW',
    is_auto_approved BOOLEAN NOT NULL DEFAULT false,
    approval_status TEXT NOT NULL DEFAULT 'pending',
    receipt_url TEXT
);

-- Exchange Rates
CREATE TABLE public.exchange_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    base_currency currency_code NOT NULL,
    target_currency currency_code NOT NULL,
    rate DECIMAL(15,6) NOT NULL,
    effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Inspection Media
CREATE TABLE public.inspection_media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    package_id UUID NOT NULL REFERENCES public.packages(id) ON DELETE CASCADE,
    media_type media_type NOT NULL DEFAULT 'photo',
    file_url TEXT NOT NULL,
    caption TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settlement_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inspection_media ENABLE ROW LEVEL SECURITY;

-- Admin: full access
CREATE POLICY "admin_all" ON public.users FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.packages FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.quotes FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.quote_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.guides FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.assignments FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.settlements FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.settlement_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.exchange_rates FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all" ON public.inspection_media FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);

-- Guide: read own data
CREATE POLICY "guide_read_own" ON public.assignments FOR SELECT USING (
    guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid())
);
CREATE POLICY "guide_read_own" ON public.settlements FOR SELECT USING (
    guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid())
);
CREATE POLICY "guide_insert_own" ON public.settlements FOR INSERT WITH CHECK (
    guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid())
);
CREATE POLICY "guide_insert_own" ON public.settlement_items FOR INSERT WITH CHECK (
    settlement_id IN (SELECT s.id FROM public.settlements s WHERE s.guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid()))
);

-- Public read for packages and exchange rates
CREATE POLICY "public_read" ON public.packages FOR SELECT USING (true);
CREATE POLICY "public_read" ON public.exchange_rates FOR SELECT USING (true);
```

**Step 2: 시드 데이터 SQL 작성**

```sql
-- supabase/seed.sql

-- 샘플 환율 (2024 기준 근사치)
INSERT INTO public.exchange_rates (base_currency, target_currency, rate) VALUES
('KRW', 'THB', 0.026),
('KRW', 'VND', 18.5),
('KRW', 'LAK', 15.8),
('THB', 'KRW', 38.5),
('THB', 'VND', 711.0),
('THB', 'LAK', 607.0),
('VND', 'KRW', 0.054),
('VND', 'THB', 0.0014),
('VND', 'LAK', 0.854),
('LAK', 'KRW', 0.063),
('LAK', 'THB', 0.00165),
('LAK', 'VND', 1.17);

-- 샘플 패키지 (치앙마이)
INSERT INTO public.packages (name, type, region, duration_days, base_cost, margin_rate, description) VALUES
('치앙마이 세이브 3박4일', 'save', 'chiangmai', 4, '{"KRW": 450000, "THB": 11700}', 15.00, '알뜰한 치앙마이 여행. 기본 숙소, 시내 관광 포함.'),
('치앙마이 스탠다드 4박5일', 'standard', 'chiangmai', 5, '{"KRW": 680000, "THB": 17680}', 20.00, '인기 치앙마이 코스. 도이수텝, 엘리펀트 캠프 포함.'),
('치앙마이 프리미엄 5박6일', 'premium', 'chiangmai', 6, '{"KRW": 1200000, "THB": 31200}', 25.00, '럭셔리 리조트, 프라이빗 투어, 스파 포함.'),
('치앙마이 인센티브 3박4일', 'incentive', 'chiangmai', 4, '{"KRW": 550000, "THB": 14300}', 30.00, '기업 인센티브 전용. 쇼핑 일정 포함, 단체 할인.');
```

**Step 3: 커밋**

```bash
git add supabase/ && git commit -m "db: Supabase 스키마 및 시드 데이터 추가"
```

---

## Task 4: Supabase 클라이언트 및 인증 설정

**Files:**
- Create: `src/lib/supabase/client.ts`
- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/middleware.ts`
- Create: `src/middleware.ts`
- Create: `src/lib/supabase/types.ts`

**Step 1: Supabase 타입 정의**

```typescript
// src/lib/supabase/types.ts
export type UserRole = 'admin' | 'guide'
export type UserLanguage = 'ko' | 'en'
export type PackageType = 'save' | 'standard' | 'premium' | 'incentive'
export type CurrencyCode = 'KRW' | 'THB' | 'VND' | 'LAK'
export type QuoteStatus = 'draft' | 'pending' | 'approved' | 'rejected'
export type AssignmentStatus = 'assigned' | 'in_progress' | 'completed'
export type SettlementStatus = 'pending' | 'review' | 'approved'

export interface User {
  id: string
  email: string
  role: UserRole
  name: string
  language: UserLanguage
  created_at: string
}

export interface Package {
  id: string
  name: string
  type: PackageType
  region: string
  duration_days: number
  base_cost: Record<CurrencyCode, number>
  margin_rate: number
  description: string | null
  created_at: string
}

export interface Quote {
  id: string
  package_id: string | null
  created_by: string | null
  client_name: string
  client_company: string | null
  pax: number
  travel_date: string
  total_cost: number
  total_price: number
  margin_amount: number
  currency: CurrencyCode
  status: QuoteStatus
  approved_by: string | null
  pdf_url: string | null
  created_at: string
}

export interface QuoteItem {
  id: string
  quote_id: string
  item_type: string
  item_name: string
  unit_cost: number
  quantity: number
  currency: CurrencyCode
  subtotal: number
  notes: string | null
}

export interface Guide {
  id: string
  user_id: string
  region: string
  languages: string[]
  specialties: string[]
  rating: number
  total_tours: number
  shopping_performance: number
  complaint_count: number
}

export interface Assignment {
  id: string
  quote_id: string
  guide_id: string
  status: AssignmentStatus
  start_date: string
  end_date: string
  notes: string | null
  created_at: string
}

export interface Settlement {
  id: string
  assignment_id: string
  guide_id: string
  status: SettlementStatus
  total_revenue: number
  total_expense: number
  company_commission: number
  guide_commission: number
  profit: number
  profit_rate: number
  created_at: string
}

export interface SettlementItem {
  id: string
  settlement_id: string
  category: string
  description: string
  amount: number
  currency: CurrencyCode
  is_auto_approved: boolean
  approval_status: string
  receipt_url: string | null
}

export interface ExchangeRate {
  id: string
  base_currency: CurrencyCode
  target_currency: CurrencyCode
  rate: number
  effective_date: string
  created_at: string
}
```

**Step 2: 브라우저 클라이언트**

```typescript
// src/lib/supabase/client.ts
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**Step 3: 서버 클라이언트**

```typescript
// src/lib/supabase/server.ts
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}
```

**Step 4: 미들웨어 (인증 세션 갱신)**

```typescript
// src/middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )
  const { data: { user } } = await supabase.auth.getUser()

  // 미인증 시 로그인으로 리다이렉트
  if (!user && !request.nextUrl.pathname.startsWith('/login')) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: ['/admin/:path*', '/guide/:path*'],
}
```

**Step 5: 커밋**

```bash
git add src/lib/ src/middleware.ts && git commit -m "feat: Supabase 클라이언트 및 인증 미들웨어 설정"
```

---

## Task 5: i18n (next-intl) 설정

**Files:**
- Create: `src/i18n/request.ts`
- Create: `src/i18n/routing.ts`
- Create: `messages/ko.json`
- Create: `messages/en.json`

**Step 1: next-intl 라우팅 설정**

```typescript
// src/i18n/routing.ts
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['ko', 'en'],
  defaultLocale: 'ko',
})
```

**Step 2: 서버 request 설정**

```typescript
// src/i18n/request.ts
import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale || 'ko'
  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  }
})
```

**Step 3: 한국어 메시지 파일**

```json
// messages/ko.json
{
  "common": {
    "appName": "랜드사 운영 시스템",
    "save": "저장",
    "cancel": "취소",
    "delete": "삭제",
    "edit": "수정",
    "create": "생성",
    "search": "검색",
    "filter": "필터",
    "approve": "승인",
    "reject": "반려",
    "download": "다운로드",
    "status": "상태",
    "actions": "작업",
    "loading": "로딩 중...",
    "noData": "데이터가 없습니다"
  },
  "nav": {
    "dashboard": "대시보드",
    "quotes": "견적 관리",
    "packages": "패키지 관리",
    "guides": "가이드 관리",
    "assignments": "가이드 배정",
    "settlements": "정산 관리",
    "reports": "손익 리포트",
    "exchangeRates": "환율 관리",
    "settings": "설정"
  },
  "quote": {
    "title": "견적 관리",
    "new": "새 견적",
    "clientName": "고객명",
    "clientCompany": "고객 회사",
    "pax": "인원수",
    "travelDate": "여행일",
    "totalCost": "총원가",
    "totalPrice": "총판매가",
    "margin": "마진",
    "currency": "통화",
    "draft": "초안",
    "pending": "승인 대기",
    "approved": "승인됨",
    "rejected": "반려됨",
    "generatePdf": "PDF 생성",
    "validationError": "검증 오류",
    "negativeMargin": "마이너스 마진이 발생합니다. 승인이 필요합니다."
  },
  "settlement": {
    "title": "정산 관리",
    "revenue": "매출",
    "expense": "지출",
    "companyCommission": "회사 커미션",
    "guideCommission": "가이드 커미션",
    "profit": "순이익",
    "profitRate": "수익률",
    "autoApproved": "자동 승인",
    "needsReview": "검토 필요"
  },
  "guide": {
    "title": "가이드 관리",
    "region": "담당 지역",
    "languages": "구사 언어",
    "specialties": "전문 분야",
    "rating": "평점",
    "totalTours": "총 투어 수",
    "shoppingPerformance": "쇼핑 성과",
    "complaintCount": "컴플레인 수",
    "recommend": "AI 추천 배정"
  },
  "report": {
    "title": "손익 리포트",
    "byEvent": "행사별",
    "byGuide": "가이드별",
    "byRegion": "지역별"
  },
  "currency": {
    "KRW": "원 (KRW)",
    "THB": "바트 (THB)",
    "VND": "동 (VND)",
    "LAK": "킵 (LAK)"
  }
}
```

**Step 4: 영어 메시지 파일**

```json
// messages/en.json
{
  "common": {
    "appName": "Land Operator System",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "create": "Create",
    "search": "Search",
    "filter": "Filter",
    "approve": "Approve",
    "reject": "Reject",
    "download": "Download",
    "status": "Status",
    "actions": "Actions",
    "loading": "Loading...",
    "noData": "No data available"
  },
  "nav": {
    "dashboard": "Dashboard",
    "quotes": "Quotes",
    "packages": "Packages",
    "guides": "Guides",
    "assignments": "Assignments",
    "settlements": "Settlements",
    "reports": "P&L Reports",
    "exchangeRates": "Exchange Rates",
    "settings": "Settings"
  },
  "quote": {
    "title": "Quote Management",
    "new": "New Quote",
    "clientName": "Client Name",
    "clientCompany": "Client Company",
    "pax": "PAX",
    "travelDate": "Travel Date",
    "totalCost": "Total Cost",
    "totalPrice": "Total Price",
    "margin": "Margin",
    "currency": "Currency",
    "draft": "Draft",
    "pending": "Pending",
    "approved": "Approved",
    "rejected": "Rejected",
    "generatePdf": "Generate PDF",
    "validationError": "Validation Error",
    "negativeMargin": "Negative margin detected. Approval required."
  },
  "settlement": {
    "title": "Settlement Management",
    "revenue": "Revenue",
    "expense": "Expense",
    "companyCommission": "Company Commission",
    "guideCommission": "Guide Commission",
    "profit": "Net Profit",
    "profitRate": "Profit Rate",
    "autoApproved": "Auto Approved",
    "needsReview": "Needs Review"
  },
  "guide": {
    "title": "Guide Management",
    "region": "Region",
    "languages": "Languages",
    "specialties": "Specialties",
    "rating": "Rating",
    "totalTours": "Total Tours",
    "shoppingPerformance": "Shopping Performance",
    "complaintCount": "Complaints",
    "recommend": "AI Recommended"
  },
  "report": {
    "title": "P&L Reports",
    "byEvent": "By Event",
    "byGuide": "By Guide",
    "byRegion": "By Region"
  },
  "currency": {
    "KRW": "Won (KRW)",
    "THB": "Baht (THB)",
    "VND": "Dong (VND)",
    "LAK": "Kip (LAK)"
  }
}
```

**Step 5: next.config.ts에 next-intl 플러그인 추가**

`next.config.ts`에 `createNextIntlPlugin` 적용.

**Step 6: 커밋**

```bash
git add src/i18n/ messages/ next.config.ts && git commit -m "feat: i18n 설정 (한/영 다국어 지원)"
```

---

## Task 6: 레이아웃 및 네비게이션 (관리자)

**Files:**
- Create: `src/app/(admin)/layout.tsx`
- Create: `src/app/(admin)/admin/layout.tsx`
- Create: `src/components/admin/sidebar.tsx`
- Create: `src/components/admin/header.tsx`
- Create: `src/app/login/page.tsx`

**Step 1: 로그인 페이지**

Supabase Auth를 이용한 이메일/비밀번호 로그인 폼 구현. 로그인 성공 시 역할에 따라 `/admin` 또는 `/guide`로 리다이렉트.

**Step 2: 관리자 사이드바**

shadcn/ui 기반 사이드바. 네비게이션 항목:
- 대시보드, 견적 관리, 패키지 관리, 가이드 관리, 가이드 배정, 정산 관리, 손익 리포트, 환율 관리, 설정
- 하단에 사용자 정보 및 로그아웃 버튼
- 한/영 언어 전환 토글

**Step 3: 관리자 헤더**

현재 페이지 제목, 브레드크럼, 언어 전환 드롭다운.

**Step 4: 관리자 레이아웃**

`(admin)/layout.tsx`에서 사이드바 + 헤더 + 메인 콘텐츠 영역 구성.

**Step 5: 커밋**

```bash
git add src/app/ src/components/ && git commit -m "feat: 관리자 레이아웃, 사이드바, 로그인 페이지"
```

---

## Task 7: 관리자 대시보드

**Files:**
- Create: `src/app/(admin)/admin/page.tsx`
- Create: `src/components/admin/dashboard/stats-cards.tsx`
- Create: `src/components/admin/dashboard/recent-quotes.tsx`
- Create: `src/components/admin/dashboard/upcoming-events.tsx`
- Create: `src/components/admin/dashboard/pnl-summary.tsx`

**Step 1: 대시보드 통계 카드**

4개 카드: 이번 달 견적 수, 미승인 견적, 진행 중 행사, 이번 달 수익률. shadcn Card 사용, Supabase에서 집계 쿼리.

**Step 2: 최근 견적 목록**

최근 5건의 견적을 테이블로 표시. 상태 배지(draft/pending/approved/rejected) 포함.

**Step 3: 오늘/이번 주 행사 목록**

진행 중인 행사(assignments) 목록. 가이드명, 고객명, 날짜 표시.

**Step 4: 손익 요약 차트**

Recharts 영역 차트로 월별 매출/비용/수익 추이 표시.

**Step 5: 커밋**

```bash
git add src/app/ src/components/ && git commit -m "feat: 관리자 대시보드 (통계, 최근 견적, 행사, 손익 차트)"
```

---

## Task 8: 패키지 관리 CRUD

**Files:**
- Create: `src/app/(admin)/admin/packages/page.tsx`
- Create: `src/app/(admin)/admin/packages/new/page.tsx`
- Create: `src/app/(admin)/admin/packages/[id]/edit/page.tsx`
- Create: `src/components/admin/packages/package-form.tsx`
- Create: `src/components/admin/packages/package-table.tsx`

**Step 1: 패키지 목록 페이지**

테이블: 패키지명, 유형, 지역, 일수, 마진율, 통화별 원가. 유형/지역 필터. 생성/수정/삭제 버튼.

**Step 2: 패키지 생성/수정 폼**

필드: name, type(select), region(select), duration_days, margin_rate, description. base_cost는 4개 통화(KRW/THB/VND/LAK) 입력 필드. shadcn Form + zod 검증.

**Step 3: CRUD API (Next.js Server Actions)**

Supabase 직접 호출로 패키지 CRUD 구현. Server Actions 사용.

**Step 4: 커밋**

```bash
git add src/app/ src/components/ && git commit -m "feat: 패키지 관리 CRUD (목록, 생성, 수정, 삭제)"
```

---

## Task 9: 견적 작성 및 자동 계산 (Phase 1 핵심)

**Files:**
- Create: `src/app/(admin)/admin/quotes/page.tsx`
- Create: `src/app/(admin)/admin/quotes/new/page.tsx`
- Create: `src/app/(admin)/admin/quotes/[id]/page.tsx`
- Create: `src/components/admin/quotes/quote-form.tsx`
- Create: `src/components/admin/quotes/quote-items-editor.tsx`
- Create: `src/components/admin/quotes/quote-table.tsx`
- Create: `src/components/admin/quotes/quote-detail.tsx`
- Create: `src/stores/quote-store.ts`
- Create: `api/routers/quotes.py`
- Create: `api/services/quote_calculator.py`
- Create: `api/services/quote_validator.py`

**Step 1: FastAPI 견적 계산 서비스**

```python
# api/services/quote_calculator.py
from pydantic import BaseModel
from decimal import Decimal

MARGIN_RATES = {
    "save": Decimal("0.15"),
    "standard": Decimal("0.20"),
    "premium": Decimal("0.25"),
    "incentive": Decimal("0.30"),
}

class QuoteItemInput(BaseModel):
    item_type: str
    item_name: str
    unit_cost: Decimal
    quantity: int

class QuoteCalculateRequest(BaseModel):
    package_type: str
    pax: int
    items: list[QuoteItemInput]
    custom_margin_rate: Decimal | None = None

class QuoteCalculateResponse(BaseModel):
    total_cost: Decimal
    total_price: Decimal
    margin_amount: Decimal
    margin_rate: Decimal
    items_subtotals: list[Decimal]

def calculate_quote(req: QuoteCalculateRequest) -> QuoteCalculateResponse:
    margin_rate = req.custom_margin_rate or MARGIN_RATES.get(req.package_type, Decimal("0.20"))
    items_subtotals = [item.unit_cost * item.quantity for item in req.items]
    total_cost = sum(items_subtotals) * req.pax
    total_price = total_cost / (1 - margin_rate)
    margin_amount = total_price - total_cost
    return QuoteCalculateResponse(
        total_cost=total_cost,
        total_price=total_price,
        margin_amount=margin_amount,
        margin_rate=margin_rate,
        items_subtotals=items_subtotals,
    )
```

**Step 2: FastAPI 견적 검증 서비스**

```python
# api/services/quote_validator.py
from pydantic import BaseModel
from decimal import Decimal

class ValidationError(BaseModel):
    field: str
    message: str
    severity: str  # "error" | "warning"

class QuoteValidateRequest(BaseModel):
    client_name: str | None
    pax: int | None
    travel_date: str | None
    items: list[dict]
    total_cost: Decimal
    total_price: Decimal
    margin_amount: Decimal

def validate_quote(req: QuoteValidateRequest) -> list[ValidationError]:
    errors = []
    if not req.client_name:
        errors.append(ValidationError(field="client_name", message="고객명은 필수입니다", severity="error"))
    if not req.pax or req.pax <= 0:
        errors.append(ValidationError(field="pax", message="인원수는 1명 이상이어야 합니다", severity="error"))
    if not req.travel_date:
        errors.append(ValidationError(field="travel_date", message="여행일은 필수입니다", severity="error"))
    if not req.items:
        errors.append(ValidationError(field="items", message="견적 항목이 최소 1개 이상 필요합니다", severity="error"))
    if req.margin_amount < 0:
        errors.append(ValidationError(field="margin", message="마이너스 마진입니다. 승인이 필요합니다.", severity="warning"))
    for i, item in enumerate(req.items):
        if not item.get("item_name"):
            errors.append(ValidationError(field=f"items[{i}].item_name", message="항목명은 필수입니다", severity="error"))
        if item.get("unit_cost", 0) <= 0:
            errors.append(ValidationError(field=f"items[{i}].unit_cost", message="단가는 0보다 커야 합니다", severity="error"))
    return errors
```

**Step 3: FastAPI 라우터 등록**

```python
# api/routers/quotes.py
from fastapi import APIRouter
from api.services.quote_calculator import calculate_quote, QuoteCalculateRequest
from api.services.quote_validator import validate_quote, QuoteValidateRequest

router = APIRouter(prefix="/api/quotes", tags=["quotes"])

@router.post("/calculate")
def api_calculate_quote(req: QuoteCalculateRequest):
    return calculate_quote(req)

@router.post("/validate")
def api_validate_quote(req: QuoteValidateRequest):
    return validate_quote(req)
```

`api/main.py`에 `app.include_router(router)` 추가.

**Step 4: 프론트엔드 Zustand 견적 스토어**

견적 폼 상태 관리: 패키지 선택, 항목 추가/삭제/수정, 자동 계산 결과, 검증 오류.

**Step 5: 견적 작성 폼 UI**

패키지 선택 → 고객 정보 입력 → 항목 추가(동적 행 추가) → 실시간 자동 계산 → 검증 → 저장/제출.

**Step 6: 견적 목록 페이지**

테이블: 견적 번호, 고객, 패키지, 인원, 여행일, 금액, 상태. 상태별 필터, 검색. 승인/반려 버튼.

**Step 7: 견적 상세 페이지**

견적 전체 정보 표시, 항목 테이블, 승인/반려/PDF 생성 버튼.

**Step 8: 커밋**

```bash
git add api/ src/ && git commit -m "feat: 견적 작성, 자동 계산, 오류 검증 (Phase 1 핵심)"
```

---

## Task 10: PDF 제안서 생성

**Files:**
- Create: `api/services/pdf_generator.py`
- Create: `api/templates/quote_pdf.html`
- Modify: `api/routers/quotes.py` — PDF 엔드포인트 추가

**Step 1: HTML 템플릿 작성**

Jinja2 템플릿으로 견적 정보를 포함한 깔끔한 PDF 레이아웃. 회사 로고, 고객 정보, 견적 항목 테이블, 총액, 담당자 정보 포함.

**Step 2: WeasyPrint PDF 생성 서비스**

```python
# api/services/pdf_generator.py
from weasyprint import HTML
from jinja2 import Environment, FileSystemLoader
from pathlib import Path
import tempfile

template_dir = Path(__file__).parent.parent / "templates"
env = Environment(loader=FileSystemLoader(str(template_dir)))

def generate_quote_pdf(quote_data: dict) -> bytes:
    template = env.get_template("quote_pdf.html")
    html_content = template.render(**quote_data)
    pdf_bytes = HTML(string=html_content).write_pdf()
    return pdf_bytes
```

**Step 3: PDF 엔드포인트**

`POST /api/quotes/pdf` — 견적 ID를 받아 DB에서 조회, PDF 생성, Supabase Storage에 업로드, URL 반환.

**Step 4: 프론트엔드 PDF 다운로드**

견적 상세 페이지에서 "PDF 생성" 버튼 클릭 시 FastAPI 호출 → PDF URL 반환 → 다운로드.

**Step 5: 커밋**

```bash
git add api/ src/ && git commit -m "feat: PDF 제안서 자동 생성 (WeasyPrint)"
```

---

## Task 11: 환율 관리 및 다통화 환산

**Files:**
- Create: `src/app/(admin)/admin/exchange-rates/page.tsx`
- Create: `src/components/admin/exchange-rates/rate-table.tsx`
- Create: `src/components/admin/exchange-rates/rate-form.tsx`
- Create: `src/lib/currency.ts`
- Create: `api/services/currency_converter.py`
- Modify: `api/routers/quotes.py` — 환율 변환 엔드포인트 추가

**Step 1: 통화 유틸리티 (프론트엔드)**

```typescript
// src/lib/currency.ts
export type CurrencyCode = 'KRW' | 'THB' | 'VND' | 'LAK'

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  KRW: '₩', THB: '฿', VND: '₫', LAK: '₭',
}

export const CURRENCY_NAMES: Record<CurrencyCode, string> = {
  KRW: '한국 원', THB: '태국 바트', VND: '베트남 동', LAK: '라오스 킵',
}

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat(currency === 'KRW' ? 'ko-KR' : 'en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'KRW' ? 0 : 2,
  }).format(amount)
}
```

**Step 2: FastAPI 환율 변환**

```python
# api/services/currency_converter.py
from decimal import Decimal
from pydantic import BaseModel

class ConvertRequest(BaseModel):
    amount: Decimal
    from_currency: str
    to_currency: str
    rate: Decimal

def convert_currency(req: ConvertRequest) -> Decimal:
    return req.amount * req.rate
```

**Step 3: 환율 관리 페이지**

현재 환율 테이블(12개 통화 쌍), 환율 수정 폼, 이력 조회.

**Step 4: 커밋**

```bash
git add src/ api/ && git commit -m "feat: 환율 관리 및 다통화 환산"
```

---

## Task 12: 가이드 관리

**Files:**
- Create: `src/app/(admin)/admin/guides/page.tsx`
- Create: `src/app/(admin)/admin/guides/[id]/page.tsx`
- Create: `src/components/admin/guides/guide-table.tsx`
- Create: `src/components/admin/guides/guide-detail.tsx`
- Create: `src/components/admin/guides/guide-stats.tsx`

**Step 1: 가이드 목록 페이지**

테이블: 이름, 담당 지역, 구사 언어, 평점, 투어 수, 쇼핑 성과, 컴플레인 수. 지역/언어 필터.

**Step 2: 가이드 상세 페이지**

성과 데이터 카드, 배정 이력 테이블, 정산 이력. Recharts로 월별 성과 차트.

**Step 3: 커밋**

```bash
git add src/ && git commit -m "feat: 가이드 관리 (목록, 상세, 성과 데이터)"
```

---

## Task 13: 가이드 배정 및 AI 추천 (Phase 3)

**Files:**
- Create: `src/app/(admin)/admin/assignments/page.tsx`
- Create: `src/app/(admin)/admin/assignments/new/page.tsx`
- Create: `src/components/admin/assignments/assignment-table.tsx`
- Create: `src/components/admin/assignments/recommend-panel.tsx`
- Create: `src/components/admin/assignments/calendar-view.tsx`
- Create: `api/routers/assignments.py`
- Create: `api/services/guide_recommender.py`

**Step 1: AI 가이드 추천 서비스**

```python
# api/services/guide_recommender.py
from pydantic import BaseModel
from decimal import Decimal

class GuideScore(BaseModel):
    guide_id: str
    guide_name: str
    score: Decimal
    reasons: list[str]

class RecommendRequest(BaseModel):
    quote_id: str
    event_type: str  # "shopping" | "no_option" | "premium" | "standard"
    start_date: str
    end_date: str
    region: str

def recommend_guides(
    req: RecommendRequest,
    guides: list[dict],
    assignments: list[dict],
) -> list[GuideScore]:
    # 가중치 (행사 성격에 따라 조정)
    weights = {"shopping": 0.3, "option": 0.2, "rating": 0.3, "complaint": 0.2}
    if req.event_type == "shopping":
        weights = {"shopping": 0.5, "option": 0.1, "rating": 0.2, "complaint": 0.2}
    elif req.event_type == "no_option":
        weights = {"shopping": 0.1, "option": 0.1, "rating": 0.5, "complaint": 0.3}

    results = []
    for guide in guides:
        if guide["region"] != req.region:
            continue
        # 일정 겹침 체크
        has_conflict = any(
            a["guide_id"] == guide["id"]
            and a["start_date"] <= req.end_date
            and a["end_date"] >= req.start_date
            for a in assignments
        )
        if has_conflict:
            continue
        # 연속 배정 체크 (3일 이내 기존 배정 있으면 감점)
        score = (
            Decimal(str(guide.get("shopping_performance", 0))) * Decimal(str(weights["shopping"]))
            + Decimal(str(guide.get("total_tours", 0))) * Decimal(str(weights["option"])) / 100
            + Decimal(str(guide.get("rating", 0))) * Decimal(str(weights["rating"]))
            - Decimal(str(guide.get("complaint_count", 0))) * Decimal(str(weights["complaint"])) / 10
        )
        reasons = []
        if guide.get("shopping_performance", 0) > 80:
            reasons.append("쇼핑 성과 우수")
        if guide.get("rating", 0) >= 4.5:
            reasons.append("높은 평점")
        if guide.get("complaint_count", 0) == 0:
            reasons.append("컴플레인 없음")
        results.append(GuideScore(
            guide_id=guide["id"],
            guide_name=guide.get("name", ""),
            score=round(score, 2),
            reasons=reasons,
        ))
    results.sort(key=lambda x: x.score, reverse=True)
    return results[:5]
```

**Step 2: FastAPI 배정 추천 라우터**

`POST /api/assignments/recommend` 엔드포인트. Supabase에서 가이드 및 배정 데이터 조회 후 추천.

**Step 3: 배정 목록 페이지**

테이블: 행사(견적), 가이드, 기간, 상태. 캘린더 뷰 토글 (월별 일정 보기).

**Step 4: 새 배정 페이지**

견적 선택 → AI 추천 패널 표시 (추천 점수, 사유) → 가이드 선택 → 배정 확인.

**Step 5: 커밋**

```bash
git add src/ api/ && git commit -m "feat: 가이드 배정 및 AI 추천 (Phase 3)"
```

---

## Task 14: 정산 관리 (Phase 2 - 관리자)

**Files:**
- Create: `src/app/(admin)/admin/settlements/page.tsx`
- Create: `src/app/(admin)/admin/settlements/[id]/page.tsx`
- Create: `src/components/admin/settlements/settlement-table.tsx`
- Create: `src/components/admin/settlements/settlement-detail.tsx`
- Create: `src/components/admin/settlements/expense-review.tsx`
- Create: `api/routers/settlements.py`
- Create: `api/services/commission_calculator.py`
- Create: `api/services/expense_classifier.py`

**Step 1: 커미션 자동 분배 계산**

```python
# api/services/commission_calculator.py
from pydantic import BaseModel
from decimal import Decimal

DEFAULT_RATES = {
    "shopping": {"company": Decimal("0.70"), "guide": Decimal("0.30")},
    "option": {"company": Decimal("0.60"), "guide": Decimal("0.40")},
}

class CommissionItem(BaseModel):
    category: str
    amount: Decimal

class CommissionResult(BaseModel):
    total_revenue: Decimal
    total_expense: Decimal
    company_commission: Decimal
    guide_commission: Decimal
    profit: Decimal
    profit_rate: Decimal

def calculate_commission(
    revenue_items: list[CommissionItem],
    expense_items: list[CommissionItem],
) -> CommissionResult:
    total_revenue = Decimal(0)
    company_commission = Decimal(0)
    guide_commission = Decimal(0)
    for item in revenue_items:
        total_revenue += item.amount
        rates = DEFAULT_RATES.get(item.category, DEFAULT_RATES["shopping"])
        company_commission += item.amount * rates["company"]
        guide_commission += item.amount * rates["guide"]
    total_expense = sum(item.amount for item in expense_items)
    profit = total_revenue - total_expense
    profit_rate = (profit / total_revenue * 100) if total_revenue > 0 else Decimal(0)
    return CommissionResult(
        total_revenue=total_revenue,
        total_expense=total_expense,
        company_commission=round(company_commission, 2),
        guide_commission=round(guide_commission, 2),
        profit=round(profit, 2),
        profit_rate=round(profit_rate, 2),
    )
```

**Step 2: 돌발 지출 자동 분류**

```python
# api/services/expense_classifier.py
from decimal import Decimal

AUTO_APPROVE_CATEGORIES = ["fuel", "toll", "parking", "meal_staff"]
AUTO_APPROVE_THRESHOLD = Decimal("50000")  # KRW 기준

def classify_expense(category: str, amount: Decimal) -> bool:
    """True이면 자동 승인, False이면 검토 대상"""
    if category in AUTO_APPROVE_CATEGORIES and amount <= AUTO_APPROVE_THRESHOLD:
        return True
    return False
```

**Step 3: 정산 라우터**

`POST /api/settlements/calculate`, `POST /api/settlements/classify` 엔드포인트.

**Step 4: 정산 목록 페이지**

테이블: 행사, 가이드, 매출, 지출, 커미션, 손익, 상태. 상태별 필터. 자동 승인/검토 필요 배지.

**Step 5: 정산 상세 페이지**

정산 항목 테이블, 커미션 분배 내역, 돌발 지출 검토 영역 (승인/반려 버튼).

**Step 6: 커밋**

```bash
git add src/ api/ && git commit -m "feat: 정산 관리 - 커미션 분배, 돌발 지출 분류 (Phase 2)"
```

---

## Task 15: 가이드 모바일 웹

**Files:**
- Create: `src/app/(guide)/layout.tsx`
- Create: `src/app/(guide)/guide/page.tsx`
- Create: `src/app/(guide)/guide/assignments/[id]/page.tsx`
- Create: `src/app/(guide)/guide/settlements/page.tsx`
- Create: `src/app/(guide)/guide/settlements/new/page.tsx`
- Create: `src/components/guide/mobile-nav.tsx`
- Create: `src/components/guide/settlement-form.tsx`

**Step 1: 가이드 모바일 레이아웃**

모바일 최적화 레이아웃. 하단 탭 네비게이션 (내 일정, 정산 입력, 정산 이력). 상단 헤더에 이름/언어 전환.

**Step 2: 내 일정 페이지**

배정된 행사 카드 리스트. 날짜순 정렬, 상태 배지 (배정됨/진행중/완료).

**Step 3: 행사 상세**

고객 정보, 일정, 패키지 정보, 주의사항 표시.

**Step 4: 정산 입력 폼**

선택형 항목 위주 입력 폼. 카테고리(쇼핑/옵션/지출) 탭 → 금액 입력 → 영수증 사진 첨부(Supabase Storage) → 제출.

**Step 5: 정산 이력**

내 정산 목록. 상태별 필터. 상세 보기.

**Step 6: 커밋**

```bash
git add src/ && git commit -m "feat: 가이드 모바일 웹 (일정, 정산 입력, 이력)"
```

---

## Task 16: 손익 리포트 (Phase 2)

**Files:**
- Create: `src/app/(admin)/admin/reports/page.tsx`
- Create: `src/components/admin/reports/pnl-chart.tsx`
- Create: `src/components/admin/reports/report-filters.tsx`
- Create: `src/components/admin/reports/report-table.tsx`
- Create: `api/routers/reports.py`

**Step 1: FastAPI 손익 집계**

`GET /api/reports/pnl` — 기간/지역/가이드 필터 파라미터. Supabase에서 settlements + quotes 조인하여 집계.

**Step 2: 리포트 페이지**

탭: 행사별, 가이드별, 지역별. 각 탭에 필터(기간, 지역, 가이드) + Recharts 차트 + 데이터 테이블. 차트: 바 차트(매출/비용/수익), 파이 차트(지역별 비중), 라인 차트(월별 추이).

**Step 3: 커밋**

```bash
git add src/ api/ && git commit -m "feat: 손익 리포트 (행사별/가이드별/지역별 차트)"
```

---

## Task 17: 설정 및 사용자 관리

**Files:**
- Create: `src/app/(admin)/admin/settings/page.tsx`
- Create: `src/components/admin/settings/user-management.tsx`
- Create: `src/components/admin/settings/commission-settings.tsx`
- Create: `src/components/admin/settings/system-settings.tsx`

**Step 1: 사용자 관리**

사용자 목록, 새 사용자 초대 (이메일 + 역할), 역할 변경, 비활성화.

**Step 2: 커미션 비율 설정**

쇼핑/옵션별 회사/가이드 분배 비율 수정. 돌발 지출 자동 승인 카테고리 및 임계값 설정.

**Step 3: 시스템 설정**

기본 통화, 기본 언어, PDF 템플릿 설정.

**Step 4: 커밋**

```bash
git add src/ && git commit -m "feat: 설정 - 사용자 관리, 커미션 설정, 시스템 설정"
```

---

## Task 18: 샘플 데이터 및 E2E 확인

**Files:**
- Modify: `supabase/seed.sql` — 더 풍부한 샘플 데이터 추가

**Step 1: 풍부한 시드 데이터**

- 관리자 2명, 가이드 5명
- 패키지 8개 (치앙마이 4, 방콕 2, 라오스 1, 베트남 1)
- 견적 10건 (각 상태별 분포)
- 배정 8건, 정산 6건
- 환율 12개 통화 쌍

**Step 2: 전체 흐름 확인**

1. 로그인 → 대시보드
2. 패키지 조회 → 견적 작성 → 자동 계산 → 검증 → 승인 → PDF 생성
3. 가이드 배정 → AI 추천 → 배정 확정
4. 가이드 모바일: 일정 확인 → 정산 입력
5. 관리자: 정산 검토 → 승인
6. 손익 리포트 확인

**Step 3: 커밋**

```bash
git add supabase/ && git commit -m "chore: 시드 데이터 보강 및 E2E 흐름 확인"
```

---

## 요약

| Task | 내용 | 예상 규모 |
|------|------|----------|
| 1 | Next.js 프로젝트 초기화 | 소 |
| 2 | Python FastAPI 초기화 | 소 |
| 3 | DB 스키마 및 시드 데이터 | 중 |
| 4 | Supabase 클라이언트 및 인증 | 중 |
| 5 | i18n 설정 | 소 |
| 6 | 레이아웃 및 네비게이션 | 중 |
| 7 | 관리자 대시보드 | 중 |
| 8 | 패키지 관리 CRUD | 중 |
| 9 | 견적 작성 및 자동 계산 | 대 |
| 10 | PDF 제안서 생성 | 중 |
| 11 | 환율 관리 및 다통화 | 중 |
| 12 | 가이드 관리 | 중 |
| 13 | 가이드 배정 및 AI 추천 | 대 |
| 14 | 정산 관리 | 대 |
| 15 | 가이드 모바일 웹 | 대 |
| 16 | 손익 리포트 | 중 |
| 17 | 설정 및 사용자 관리 | 중 |
| 18 | 샘플 데이터 및 E2E 확인 | 소 |
