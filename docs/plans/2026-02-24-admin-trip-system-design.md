# 동남아 랜드사 통합 운영 시스템 - 설계 문서

## 프로젝트 개요

동남아(태국, 라오스, 베트남) 랜드사 업무 효율화 및 데이터 자산화를 위한 통합 운영 시스템.
견적 산출부터 정산, 가이드 배정, 성과 분석까지 전 과정을 시스템화한다.

## 기술 아키텍처

### 시스템 구성

```
클라이언트 (Next.js)
  ├── 관리자 PC 웹 /(admin)/*
  └── 가이드 모바일 웹 /(guide)/*
        │
        ▼
  Next.js API Routes (BFF)
        │
   ┌────┴────┐
   ▼         ▼
Supabase   Python FastAPI
(DB/Auth/  (비즈니스 로직/
 Storage)   PDF/AI 추천)
```

### 기술 스택

| 영역 | 기술 |
|------|------|
| 프론트엔드 | Next.js 14 (App Router), shadcn/ui, Tailwind CSS, Zustand, Recharts |
| i18n | next-intl (한국어, 영어) |
| 백엔드 | Python FastAPI |
| PDF 생성 | WeasyPrint (HTML → PDF) |
| DB | Supabase PostgreSQL |
| 인증 | Supabase Auth (이메일/비밀번호) |
| 스토리지 | Supabase Storage |
| 배포 | Vercel (Next.js) + Railway/Fly.io (FastAPI) |

### 사용자 역할

- **관리자 (admin)**: 내근직. 견적 작성/승인, 정산 관리, 가이드 배정, 리포트 확인
- **가이드 (guide)**: 현장. 배정된 행사 확인, 정산 입력, 이력 확인

## 데이터 모델

### users
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| email | text | 로그인 이메일 |
| role | enum(admin, guide) | 사용자 역할 |
| name | text | 이름 |
| language | enum(ko, en) | 선호 언어 |
| created_at | timestamptz | |

### packages
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| name | text | 패키지명 |
| type | enum(save, standard, premium, incentive) | 패키지 유형 |
| region | text | 지역 (chiangmai, bangkok 등) |
| duration_days | int | 여행 일수 |
| base_cost | jsonb | 통화별 기본 원가 {KRW, THB, VND, LAK} |
| margin_rate | decimal | 기본 마진율 (%) |
| description | text | 설명 |
| created_at | timestamptz | |

### quotes
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| package_id | uuid FK | 패키지 참조 |
| created_by | uuid FK→users | 작성자 |
| client_name | text | 고객명 |
| client_company | text | 고객 회사명 |
| pax | int | 인원수 |
| travel_date | date | 여행 일자 |
| total_cost | decimal | 총원가 |
| total_price | decimal | 총판매가 |
| margin_amount | decimal | 마진액 |
| currency | enum(KRW, THB, VND, LAK) | 기준 통화 |
| status | enum(draft, pending, approved, rejected) | 상태 |
| approved_by | uuid FK→users | 승인자 |
| pdf_url | text | 생성된 PDF URL |
| created_at | timestamptz | |

### quote_items
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| quote_id | uuid FK | 견적 참조 |
| item_type | text | 항목 유형 (accommodation, transport, meal 등) |
| item_name | text | 항목명 |
| unit_cost | decimal | 단가 |
| quantity | int | 수량 |
| currency | enum | 통화 |
| subtotal | decimal | 소계 |
| notes | text | 비고 |

### guides
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| user_id | uuid FK→users | 사용자 계정 |
| region | text | 담당 지역 |
| languages | text[] | 구사 언어 |
| specialties | text[] | 전문 분야 |
| rating | decimal | 평점 |
| total_tours | int | 총 투어 수 |
| shopping_performance | decimal | 쇼핑 성과 지표 |
| complaint_count | int | 컴플레인 수 |

### assignments
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| quote_id | uuid FK | 견적(행사) 참조 |
| guide_id | uuid FK→guides | 배정 가이드 |
| status | enum(assigned, in_progress, completed) | 상태 |
| start_date | date | 시작일 |
| end_date | date | 종료일 |
| notes | text | 비고 |

### settlements
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| assignment_id | uuid FK | 배정 참조 |
| guide_id | uuid FK→guides | 가이드 |
| status | enum(pending, review, approved) | 상태 |
| total_revenue | decimal | 총 매출 |
| total_expense | decimal | 총 지출 |
| company_commission | decimal | 회사 커미션 |
| guide_commission | decimal | 가이드 커미션 |
| profit | decimal | 순이익 |
| profit_rate | decimal | 수익률 |
| created_at | timestamptz | |

### settlement_items
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| settlement_id | uuid FK | 정산 참조 |
| category | text | 분류 (shopping, option, expense 등) |
| description | text | 설명 |
| amount | decimal | 금액 |
| currency | enum | 통화 |
| is_auto_approved | boolean | 자동 승인 여부 |
| approval_status | text | 승인 상태 |
| receipt_url | text | 영수증 URL |

### exchange_rates
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| base_currency | enum | 기준 통화 |
| target_currency | enum | 대상 통화 |
| rate | decimal | 환율 |
| effective_date | date | 적용일 |
| created_at | timestamptz | |

### inspection_media
| 컬럼 | 타입 | 설명 |
|------|------|------|
| id | uuid PK | |
| package_id | uuid FK | 패키지 참조 |
| media_type | enum(photo, video) | 미디어 유형 |
| file_url | text | 파일 URL |
| caption | text | 설명 |
| created_at | timestamptz | |

## 페이지 구성

### 관리자 PC 웹 — /(admin)/*

| 페이지 | 경로 | 핵심 기능 |
|--------|------|-----------|
| 대시보드 | /admin | 오늘의 행사, 미승인 견적, 정산 현황, 손익 요약 |
| 견적 목록 | /admin/quotes | 필터/검색, 상태별 분류, 일괄 승인 |
| 견적 작성 | /admin/quotes/new | 패키지 선택 → 항목 입력 → 자동 계산 → 오류 검증 |
| 견적 상세 | /admin/quotes/[id] | 상세 보기, 승인/반려, PDF 다운로드 |
| 패키지 관리 | /admin/packages | 패키지 CRUD, 원가 구조 설정 |
| 가이드 관리 | /admin/guides | 가이드 목록, 성과 데이터, 배정 이력 |
| 가이드 배정 | /admin/assignments | AI 추천 기반 배정, 일정 겹침 체크 |
| 정산 관리 | /admin/settlements | 정산 목록, 자동/수동 승인, 돌발 지출 검토 |
| 손익 리포트 | /admin/reports | 행사별/가이드별/지역별 손익 차트 |
| 환율 관리 | /admin/exchange-rates | 기준 환율 설정 및 이력 |
| 설정 | /admin/settings | 사용자 관리, 시스템 설정 |

### 가이드 모바일 웹 — /(guide)/*

| 페이지 | 경로 | 핵심 기능 |
|--------|------|-----------|
| 내 일정 | /guide | 배정된 행사 목록 |
| 행사 상세 | /guide/assignments/[id] | 행사/고객 정보, 일정 확인 |
| 정산 입력 | /guide/settlements/new | 선택형 항목 입력 |
| 정산 이력 | /guide/settlements | 내 정산 내역 |

## Python FastAPI 엔드포인트

| 엔드포인트 | 기능 |
|------------|------|
| POST /api/quotes/calculate | 견적 자동 계산 |
| POST /api/quotes/validate | 견적 오류 검증 |
| POST /api/quotes/pdf | PDF 제안서 생성 |
| POST /api/settlements/calculate | 커미션 분배 계산 |
| POST /api/settlements/classify | 돌발 지출 분류 |
| POST /api/assignments/recommend | AI 가이드 배정 추천 |
| GET /api/reports/pnl | 손익 집계 |
| POST /api/exchange-rates/convert | 다통화 환산 |

## 핵심 비즈니스 로직

### 견적 계산
```
총원가 = Σ(항목별 단가 × 수량) × 인원수
판매가 = 총원가 / (1 - 마진율)
마진액 = 판매가 - 총원가
```
- 패키지 유형별 기본 마진율: 세이브 15%, 스탠다드 20%, 프리미엄 25%, 인센티브 30%
- 마이너스 마진 시 오류 차단, 승인 필요

### 커미션 분배
```
쇼핑 매출: 회사 70% / 가이드 30%
옵션 매출: 회사 60% / 가이드 40%
```
비율은 설정에서 변경 가능.

### AI 가이드 배정 추천
```
점수 = (쇼핑 성과 × 0.3) + (옵션 빈도 × 0.2) + (평점 × 0.3) - (컴플레인 수 × 0.2)
```
- 행사 성격에 따라 가중치 조정
- 일정 겹침, 연속 배정(3일 이상) 자동 제외

### 돌발 지출 분류
- 자동 승인: 카테고리가 사전 정의 목록에 포함 + 금액이 임계값 이하
- 검토 대상: 그 외 모든 돌발 지출

### 다통화 지원
- 기준 환율 테이블로 관리
- 환율 변경 시 관련 견적 자동 재계산 옵션 제공
- 통화: KRW, THB, VND, LAK
