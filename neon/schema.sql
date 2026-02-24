-- Neon-compatible schema (no Supabase dependencies)
-- Enums
CREATE TYPE user_role AS ENUM ('admin', 'guide');
CREATE TYPE user_language AS ENUM ('ko', 'en');
CREATE TYPE package_type AS ENUM ('save', 'standard', 'premium', 'incentive');
CREATE TYPE currency_code AS ENUM ('KRW', 'THB', 'VND', 'LAK');
CREATE TYPE quote_status AS ENUM ('draft', 'pending', 'approved', 'rejected');
CREATE TYPE assignment_status AS ENUM ('assigned', 'in_progress', 'completed');
CREATE TYPE settlement_status AS ENUM ('pending', 'review', 'approved');
CREATE TYPE media_type AS ENUM ('photo', 'video');

-- Users (standalone, no Supabase auth dependency)
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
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

-- Indexes for common queries
CREATE INDEX idx_quotes_status ON public.quotes(status);
CREATE INDEX idx_quotes_created_by ON public.quotes(created_by);
CREATE INDEX idx_quotes_travel_date ON public.quotes(travel_date);

CREATE INDEX idx_assignments_guide_id ON public.assignments(guide_id);
CREATE INDEX idx_assignments_status ON public.assignments(status);
CREATE INDEX idx_assignments_quote_id ON public.assignments(quote_id);

CREATE INDEX idx_settlements_status ON public.settlements(status);
CREATE INDEX idx_settlements_guide_id ON public.settlements(guide_id);
CREATE INDEX idx_settlements_assignment_id ON public.settlements(assignment_id);

CREATE INDEX idx_guides_user_id ON public.guides(user_id);
CREATE INDEX idx_guides_region ON public.guides(region);

CREATE INDEX idx_exchange_rates_currencies ON public.exchange_rates(base_currency, target_currency);

CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users(role);
