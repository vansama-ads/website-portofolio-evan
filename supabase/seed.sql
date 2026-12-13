-- ============================================================
-- Seed Data awal dari src/data/*.json
-- Jalankan SETELAH supabase/schema.sql
-- ============================================================

-- 1. Site Settings
insert into public.site_settings (
  id, brand_badge, display_name, full_name, role, tagline, about_bio, location,
  about_image_caption, works_intro, certificates_intro, timeline_heading, tools_heading,
  contact_intro, email, phone_display, whatsapp_url, channels, cv_title, cv_description,
  cv_backdrop_image, cv_files
) values (
  1, 'EVANSM.', 'EVANSM.', 'EVAN SATRIA MAHARDIKA',
  'Digital Designer', 'I create digital experiences through thoughtful design and technology.', 'With a focus on UI/UX and pixel art, seeking an opportunity as a UI/UX Designer, Frontend Developer, or Game Artist. Currently studying Sistem Informasi Jaringan dan Aplikasi (SIJA) at SMK Telkom Sidoarjo.', 'SIDOARJO, EAST JAVA, INDONESIA',
  'Evan Satria Mahardika — Sidoarjo, 2026', 'I create digital experiences through thoughtful design and technology.', 'Professional certifications and training credentials.',
  'Education & Experience', 'Tools', 'Get in touch or download my professional credentials.', 'evans.mahardika12@gmail.com',
  '085876335559', 'https://wa.me/6285876335559', '[{"label": "LinkedIn", "url": "https://www.linkedin.com/in/evansatria/"}, {"label": "Instagram", "url": "https://instagram.com/kitsuto_design"}, {"label": "GitHub", "url": "https://github.com/vansama-ads"}]'::jsonb,
  'Curriculum Vitae', 'Download my updated CV to view my complete academic background and job qualifications.', '/images/contact-visual.svg',
  '[{"label": "ATS", "url": "/cv/evan-satria-cv-ats.pdf", "fileName": "Evan-Satria-CV-ATS.pdf"}, {"label": "Creative", "url": "/cv/evan-satria-cv-creative.pdf", "fileName": "Evan-Satria-CV-Creative.pdf"}]'::jsonb
) on conflict (id) do update set
  brand_badge = excluded.brand_badge,
  display_name = excluded.display_name,
  full_name = excluded.full_name,
  role = excluded.role,
  tagline = excluded.tagline,
  about_bio = excluded.about_bio,
  location = excluded.location,
  about_image_caption = excluded.about_image_caption,
  works_intro = excluded.works_intro,
  certificates_intro = excluded.certificates_intro,
  timeline_heading = excluded.timeline_heading,
  tools_heading = excluded.tools_heading,
  contact_intro = excluded.contact_intro,
  email = excluded.email,
  phone_display = excluded.phone_display,
  whatsapp_url = excluded.whatsapp_url,
  channels = excluded.channels,
  cv_title = excluded.cv_title,
  cv_description = excluded.cv_description,
  cv_backdrop_image = excluded.cv_backdrop_image,
  cv_files = excluded.cv_files;

-- 2. Series Options
insert into public.series_options (scope, name, sort_order) values ('work', 'UI/UX', 0) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('work', 'FRONTEND', 1) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('work', 'FULLSTACK', 2) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('work', 'GAME', 3) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('work', 'ILLUSTRATION', 4) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('work', 'CHARACTER DESIGN', 5) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('work', 'MASKOT DESIGN', 6) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('certificate', 'COMPETITION', 0) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('certificate', 'COURSE', 1) on conflict (scope, name) do nothing;
insert into public.series_options (scope, name, sort_order) values ('certificate', 'PARTICIPANT', 2) on conflict (scope, name) do nothing;

-- 3. Works & Gallery
with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('satria', '01', 'SATRIA', 'MAGE 12 ITS', 'satria-ui-showcase.png', 'UI/UX', 'UI/UX Designer', '2026', 'COMPETITION', 'TEAM PROJECT', 'FINISHED', ARRAY['FIGMA']::text[], 'Safety & Traffic Risk Intelligence Assistant — web and mobile interface with Live and Simulation modes.', 'Safety & Traffic Risk Intelligence Assistant — helping users understand and assess traffic-related risks through clear Live and Simulation interfaces.', 'Traffic risks can be difficult to understand and anticipate. SATRIA was designed for Mage 12 ITS to give users clearer situational awareness through structured risk telemetry, Live Mode monitoring, and interactive Simulation Mode exploration.', 'Developed as an integrated smart-city safety application concept and selected to advance in the Mage 12 ITS competition.', '', true, '/images/works/satria-cover.svg', 'SATRIA - MAGE 12 ITS')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/satria-cover.svg', 'SATRIA Interface Concept', 0 from inserted_work union all select inserted_work.id, '/images/works/satria-live.svg', 'Live Mode Monitoring', 1 from inserted_work union all select inserted_work.id, '/images/works/satria-sim.svg', 'Simulation Mode Flow', 2 from inserted_work;

with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('deenia', '02', 'Deenia', 'Islamic History Platform', 'deenia-fullstack.png', 'FULLSTACK', 'UI/UX Designer & Fullstack Dev', '2026', 'PERSONAL / SCHOOL', 'INDIVIDUAL', 'FINISHED', ARRAY['LARAVEL', 'REACT', 'TYPESCRIPT', 'MYSQL', 'FIGMA']::text[], 'Educational website exploring Islamic history through an interactive timeline, lessons, and gamified quizzes.', 'Educational platform combining Laravel backend architecture and React frontend around an interactive historical timeline and quiz system.', 'Traditional material can feel static when presented purely as long text. Deenia structures Islamic history into eras, chapters, acts, lessons, and interactive quizzes with score tracking and leaderboards.', 'Built a complete full-stack web application featuring authentication, CRUD admin dashboard, API endpoints, matching-pair quizzes, and progress tracking.', '', true, '/images/works/deenia-cover.svg', 'Deenia - Educational Platform')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/deenia-cover.svg', 'Interactive Timeline View', 0 from inserted_work union all select inserted_work.id, '/images/works/deenia-quiz.svg', 'Gamified Quiz & Leaderboard', 1 from inserted_work;

with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('flank', '03', 'Flank', 'Indie Pixel-Art Game', 'flank-pixel-game.png', 'GAME', 'Game Developer & Pixel Artist', '2026', 'INDIE GAME', 'INDIVIDUAL', 'IN PROGRESS', ARRAY['GODOT', 'LIBRESPRITE', 'ASEPRITE']::text[], '2D indie game project featuring custom pixel-art characters, environment tiles, and original visual direction.', 'Indie 2D game project exploring cohesive pixel-art visual direction, character animation, and Godot gameplay systems.', 'Flank was created to push both gameplay prototyping in Godot and handcrafted 2D pixel-art character and environment production.', 'Established core pixel-art character sheets, environment direction, and playable 2D prototype loops.', '', true, '/images/works/flank-cover.svg', 'Flank - Indie Game')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/flank-cover.svg', 'Key Visual & Environment', 0 from inserted_work union all select inserted_work.id, '/images/works/flank-sprites.svg', '2D Character Sprites', 1 from inserted_work;

with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('bsa-management', '04', 'BSA Internal System', 'Toko BSA (PKL)', 'bsa-system-laravel.png', 'FULLSTACK', 'Fullstack Developer', '2026', 'SCHOOL / PKL', 'TEAM PROJECT', 'FINISHED', ARRAY['LARAVEL', 'PHP', 'MYSQL']::text[], 'Internal operational management web application built for Toko BSA during school practical work (PKL).', 'Internal management system developed for Toko BSA to organize daily operational records and workflows.', 'Developed as part of SMK Telkom Sidoarjo practical internship (PKL) requirements to digitize Toko BSA internal management processes.', 'Delivered a structured Laravel + MySQL web system tailored to store operational needs.', '', false, '/images/works/bsa-cover.svg', 'BSA Internal System - Toko BSA')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/bsa-cover.svg', 'System Architecture & Dashboard', 0 from inserted_work;

with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('farming', '05', 'Farm.ing', 'FITCOM 3.0', 'farming-fitcom3.png', 'UI/UX', 'UI/UX & CRUD Developer', '2026', 'COMPETITION', 'TEAM PROJECT', 'FINALIS', ARRAY['FIGMA', 'LARAVEL', 'PHP']::text[], 'Agricultural yield and farming equipment management web application — Finalis FITCOM 3.0 Universitas Dinamika.', 'Web platform designed to manage harvest outputs and agricultural equipment inventory cleanly.', 'Created for FITCOM 3.0 at Universitas Dinamika to help manage agricultural yields and equipment tracking in one accessible web interface.', 'Named Finalis at FITCOM 3.0 Universitas Dinamika.', '', true, '/images/works/farming-cover.svg', 'Farm.ing - FITCOM 3.0 Finalist')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/farming-cover.svg', 'Farm.ing Web Interface', 0 from inserted_work;

with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('kitsuto-illustrations', '06', 'Kitsuto Artwork', '@kitsuto_design', 'kitsuto-illustration-set.png', 'ILLUSTRATION', 'Illustrator', '2026', 'CREATIVE WORK', 'INDIVIDUAL', 'ONGOING', ARRAY['IBISPAINT', 'ASEPRITE', 'CORELDRAW']::text[], 'Selected digital illustrations, character concepts, and mascot studies published under @kitsuto_design.', 'Curated collection of original illustrations, stylized character designs, and mascot visuals.', 'An ongoing creative exploration blending digital illustration, expressive silhouettes, and game-inspired character craft.', 'Continuously showcased on @kitsuto_design and integrated into personal game and branding projects.', 'https://instagram.com/kitsuto_design', true, '/images/works/kitsuto-cover.svg', 'Kitsuto Artwork - Illustration')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/kitsuto-cover.svg', 'Illustration & Character Study', 0 from inserted_work;

with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('smart-kamarkos', '07', 'Smart KamarKos', 'UI/UX & Frontend', 'smart-kamarkos-dashboard.png', 'UI/UX', 'UI/UX & Frontend', '2025', 'PRODUCT DESIGN', 'TEAM PROJECT', 'FINISHED', ARRAY['FIGMA', 'REACT', 'ESP32']::text[], 'Smart room management and boarding house monitoring system combining UI/UX clarity with IoT integration.', 'Smart boarding room management interface connecting sensor monitoring with straightforward tenant and owner controls.', 'Managing boarding room occupancy, energy usage, and status manually causes delays. Smart KamarKos streamlines room monitoring into one intuitive dashboard.', 'Produced end-to-end UI/UX flows and frontend views ready for IoT sensor data binding.', '', true, '/images/works/kamarkos-cover.svg', 'Smart KamarKos - UI/UX & Frontend')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/kamarkos-cover.svg', 'Dashboard Overview', 0 from inserted_work union all select inserted_work.id, '/images/works/kamarkos-rooms.svg', 'Room Control & Telemetry', 1 from inserted_work;

with inserted_work as (
  insert into public.works (slug, no, title, subtitle, file_label, series, role, year, type, team, status, tools, short_description, description, background, result, demo_url, featured_on_home, cover_image, cover_caption)
  values ('masjid-ai', '08', 'Masjid.ai', 'Web Platform', 'masjid-ai-web.png', 'FRONTEND', 'Frontend Developer', '2024', 'WEB PROJECT', 'TEAM PROJECT', 'FINISHED', ARRAY['REACT', 'TYPESCRIPT', 'FIGMA']::text[], 'Modern digital companion web interface designed for accessible mosque information and community engagement.', 'Digital mosque assistant and community platform focusing on clarity, fast navigation, and clean responsive typography.', 'Communities need quick, accessible schedules and information without visual clutter. The frontend architecture emphasizes minimal hierarchy and smooth mobile responsiveness.', 'Delivered a clean, responsive web application interface tailored for everyday community access.', '', true, '/images/works/masjid-cover.svg', 'Masjid.ai - Web Platform')
  on conflict (slug) do update set title = excluded.title
  returning id
)
insert into public.work_gallery (work_id, image, caption, sort_order) select inserted_work.id, '/images/works/masjid-cover.svg', 'Landing Page Interface', 0 from inserted_work union all select inserted_work.id, '/images/works/masjid-detail.svg', 'Component & Schedule System', 1 from inserted_work;

-- 4. Certificates
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('01', 'SEFEST 2026', 'SEFEST 2026 - Web Design', 'COMPETITION', 'Telkom University Surabaya', 'MAY 2026', '/images/certificates/sefest-2026.svg', '/certificates/sefest-2026.pdf', 'Certificate-SEFEST-2026-Evan-Satria.pdf');
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('02', 'FITCOM 3.0', 'FITCOM 3.0 - Web Programing', 'COMPETITION', 'Universitas Dinamika', 'OCTOBER 2025', '/images/certificates/fitcom-3.svg', '/certificates/fitcom-3.pdf', 'Certificate-FITCOM-3-Evan-Satria.pdf');
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('03', 'Skomda Youth Collaboration', 'SYC 2025', 'PARTICIPANT', 'SMK Telkom Sidoarjo', 'MARCH 2025', '/images/certificates/skomda-youth-collaboration.svg', '/certificates/skomda-youth-collaboration.pdf', 'Certificate-Skomda-Youth-Collaboration-Evan-Satria.pdf');
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('04', 'DigiUp 2025', 'DigiUp 2025 - Laravel Web Programmer', 'COURSE', 'PT. Telkom', 'DECEMBER 2025', '/images/certificates/digiup-2025.svg', '/certificates/digiup-2025.pdf', 'Certificate-DigiUp-2025-Evan-Satria.pdf');
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('04', 'MAGE 12', 'MAGE 12 - Aplication Development', 'COMPETITION', 'Institute Teknologi Sepuluh Nopember Surabaya', 'NOVEMBER 2026', '/images/certificates/mage-12.svg', '/certificates/mage-12.pdf', 'Certificate-MAGE-12-Evan-Satria.pdf');
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('05', 'INFORMATICS EVENT 2.0', 'INFORMATICS EVENT 2.0 - Web Development', 'COMPETITION', 'Universitas Islam Sultan Agung', 'SEPTEMBER 2026', '/images/certificates/infor-event-2.svg', '/certificates/infor-event-2.pdf', 'Certificate-Infor-Event-2-Evan-Satria.pdf');
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('06', 'Learn and Connect PT Trijaya Grafika Solutindo', 'Learn and Connect PT Trijaya Grafika Solutindo', 'PARTICIPANT', 'PT. Trijaya Grafika Solutindo', 'AUGUST 2025', '/images/certificates/infor-event-2.svg', '/certificates/infor-event-2.pdf', 'Certificate-Infor-Event-2-Evan-Satria.pdf');
insert into public.certificates (no, title, subtitle, series, issuer, year, preview_image, pdf_file, download_file_name) values ('07', 'Preparation Course for Azure AI Fundamentals (AI-900)', 'Preparation Course for Azure AI Fundamentals (AI-900)', 'COURSE', 'Microsoft Learn', 'SEPTEMBER 2025', '/images/certificates/azure-ai.svg', '/certificates/azure-ai.pdf', 'Certificate-Azure-AI-Evan-Satria.pdf');

-- 5. Timeline
insert into public.timeline (title, type, skill_description, year, sort_order) values ('SMK TELKOM SIDOARJO', 'EDUCATION', 'Software and Network Engineering (SIJA). Developing skills in design, programming, and technology.', '2024 - Present', 0);
insert into public.timeline (title, type, skill_description, year, sort_order) values ('DIGITAL TALENT PROGRAM', 'EDUCATION', 'Social Media Specialist', '2025-2026', 1);

-- 6. Tools
insert into public.tools (name, icon, category, sort_order) values ('Figma', 'figma', 'DESIGN_ART', 0);
insert into public.tools (name, icon, category, sort_order) values ('ibisPaint X', 'ibispaint', 'DESIGN_ART', 1);
insert into public.tools (name, icon, category, sort_order) values ('Clip Studio Paint', 'clipstudio', 'DESIGN_ART', 2);
insert into public.tools (name, icon, category, sort_order) values ('Aseprite', 'aseprite', 'DESIGN_ART', 3);
insert into public.tools (name, icon, category, sort_order) values ('Affinity', 'affinity', 'DESIGN_ART', 4);
