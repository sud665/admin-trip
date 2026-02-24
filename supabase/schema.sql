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

-- Enable RLS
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

-- Admin policies: full access
CREATE POLICY "admin_all_users" ON public.users FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_packages" ON public.packages FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_quotes" ON public.quotes FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_quote_items" ON public.quote_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_guides" ON public.guides FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_assignments" ON public.assignments FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_settlements" ON public.settlements FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_settlement_items" ON public.settlement_items FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_exchange_rates" ON public.exchange_rates FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);
CREATE POLICY "admin_all_inspection_media" ON public.inspection_media FOR ALL USING (
    EXISTS (SELECT 1 FROM public.users u WHERE u.id = auth.uid() AND u.role = 'admin')
);

-- Guide policies
CREATE POLICY "guide_read_own_assignments" ON public.assignments FOR SELECT USING (
    guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid())
);
CREATE POLICY "guide_read_own_settlements" ON public.settlements FOR SELECT USING (
    guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid())
);
CREATE POLICY "guide_insert_own_settlements" ON public.settlements FOR INSERT WITH CHECK (
    guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid())
);
CREATE POLICY "guide_read_own_settlement_items" ON public.settlement_items FOR SELECT USING (
    settlement_id IN (SELECT s.id FROM public.settlements s WHERE s.guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid()))
);
CREATE POLICY "guide_insert_own_settlement_items" ON public.settlement_items FOR INSERT WITH CHECK (
    settlement_id IN (SELECT s.id FROM public.settlements s WHERE s.guide_id IN (SELECT g.id FROM public.guides g WHERE g.user_id = auth.uid()))
);

-- Public read
CREATE POLICY "public_read_packages" ON public.packages FOR SELECT USING (true);
CREATE POLICY "public_read_exchange_rates" ON public.exchange_rates FOR SELECT USING (true);
