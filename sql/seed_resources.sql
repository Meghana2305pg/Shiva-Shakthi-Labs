-- Seed data for Resources system
-- Target: public.resources

INSERT INTO public.resources (title, category, city, description, contact_phone, contact_whatsapp, verified, source)
VALUES
-- Bangalore NGOs (Safe Spaces)
('Good as You (GAY) Bangalore', 'safe_spaces', 'Bangalore', 'A support group for those who identify as queer. Meets every Thursday for community build and support.', '9845173166', '9845173111', true, 'ngo'),
('Swabhava Support', 'safe_spaces', 'Bangalore', 'NGO focused on health and legal rights of gender and sexual minorities. Offers counseling and support groups.', '080-22230959', '', true, 'ngo'),

-- Mumbai Helplines
('The Humsafar Trust', 'helpline', 'Mumbai', 'One of India''s oldest LGBTQ+ organizations. Provides a dedicated helpline for crisis, health and legal counsel.', '022-26123000', '9320299616', true, 'ngo'),
('Vandrevala Foundation Crisis Line', 'helpline', 'Mumbai', '24/7 Mental Health Helpline with specific training in LGBTQ+ sensitivity and crisis intervention.', '9999666555', '', false, 'manual'),

-- Legal Aid
('Alternative Law Forum (ALF)', 'legal', 'Bangalore', 'A collective of lawyers providing legal support for social justice and queer rights cases.', '080-22262111', '', true, 'ngo'),
('Orinam Legal Resource', 'legal', 'Chennai', 'Online and on-ground collective providing legal assistance and rights documentation for the community.', '', '', true, 'manual'),

-- Healthcare Clinics (Legacy)
('Dr. L. Ramakrishnan (Saathii)', 'healthcare', 'Chennai', 'Renowned provider for queer-friendly health referrals and general public health guidance.', '044-24310111', '', true, 'ngo'),
('Mist Queer Collective', 'healthcare', 'Pune', 'Verified network of affirming doctors and mental health practitioners across Tier-1 cities.', '', '9390200616', true, 'ngo');

-- Real Healthcare Entries with Sub-categories
INSERT INTO public.resources (title, category, sub_category, city, description, contact_phone, verified, source)
VALUES
('Mitr Clinic', 'healthcare', 'hormone_therapy', 'Bangalore', 'First comprehensive trans-led clinic in India providing hormone replacement therapy (HRT) and general care.', '9845173166', true, 'ngo'),
('Varta Trust', 'healthcare', 'mental_health', 'Bangalore', 'Verified resource for queer-affirmative counseling and mental health first aid.', '033-2414777', true, 'ngo'),
('Mariwala Health Initiative (MHI)', 'healthcare', 'mental_health', 'Mumbai', 'Leading organization providing funding and training for queer-affirmative mental health services across India.', '', true, 'ngo'),
('TISS iCall Helpline', 'healthcare', 'mental_health', 'Mumbai', 'Free, anonymous psychosocial counseling helpline run by the Tata Institute of Social Sciences.', '9152987821', true, 'ngo'),
('Queer Affirmative Doctors Network', 'healthcare', 'general_doctor', 'India', 'A curated directory of doctors across India verified for their inclusive and non-judgmental practice.', '', true, 'ngo');
