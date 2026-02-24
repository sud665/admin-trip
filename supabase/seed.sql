-- Exchange Rates (approximate 2024 rates)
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

-- Packages (Chiangmai)
INSERT INTO public.packages (name, type, region, duration_days, base_cost, margin_rate, description) VALUES
('치앙마이 세이브 3박4일', 'save', 'chiangmai', 4, '{"KRW": 450000, "THB": 11700}', 15.00, '알뜰한 치앙마이 여행. 기본 숙소, 시내 관광 포함.'),
('치앙마이 스탠다드 4박5일', 'standard', 'chiangmai', 5, '{"KRW": 680000, "THB": 17680}', 20.00, '인기 치앙마이 코스. 도이수텝, 엘리펀트 캠프 포함.'),
('치앙마이 프리미엄 5박6일', 'premium', 'chiangmai', 6, '{"KRW": 1200000, "THB": 31200}', 25.00, '럭셔리 리조트, 프라이빗 투어, 스파 포함.'),
('치앙마이 인센티브 3박4일', 'incentive', 'chiangmai', 4, '{"KRW": 550000, "THB": 14300}', 30.00, '기업 인센티브 전용. 쇼핑 일정 포함, 단체 할인.');

-- Packages (Bangkok)
INSERT INTO public.packages (name, type, region, duration_days, base_cost, margin_rate, description) VALUES
('방콕 스탠다드 3박4일', 'standard', 'bangkok', 4, '{"KRW": 520000, "THB": 13520}', 20.00, '방콕 시내 관광 + 아유타야 일일투어 포함.'),
('방콕 프리미엄 4박5일', 'premium', 'bangkok', 5, '{"KRW": 950000, "THB": 24700}', 25.00, '5성급 호텔, 프라이빗 디너 크루즈 포함.');

-- Packages (Laos)
INSERT INTO public.packages (name, type, region, duration_days, base_cost, margin_rate, description) VALUES
('비엔티안-루앙프라방 4박5일', 'standard', 'laos', 5, '{"KRW": 480000, "LAK": 7584000}', 20.00, '라오스 핵심 도시 탐방. 쿠앙시 폭포, 팟우동 동굴 포함.');

-- Packages (Vietnam)
INSERT INTO public.packages (name, type, region, duration_days, base_cost, margin_rate, description) VALUES
('다낭-호이안 3박4일', 'standard', 'danang', 4, '{"KRW": 420000, "VND": 7770000}', 20.00, '다낭 해변 + 호이안 구시가지 탐방.');
