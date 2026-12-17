-- =============================================================================
-- myMatch-UPC · Seed del catálogo (facultades, carreras e intereses)
-- Ejecutar DESPUÉS de supabase/schema.sql. Es idempotente.
-- Los IDs coinciden con src/config/catalog.ts.
-- =============================================================================

insert into public.faculties (id, name, slug) values
  ('11111111-1111-4111-8111-000000000001', 'Ingeniería', 'ingenieria'),
  ('11111111-1111-4111-8111-000000000002', 'Psicología', 'psicologia'),
  ('11111111-1111-4111-8111-000000000003', 'Arquitectura', 'arquitectura'),
  ('11111111-1111-4111-8111-000000000004', 'Derecho', 'derecho')
on conflict (id) do nothing;

insert into public.careers (id, faculty_id, name, slug) values
  ('22222222-2222-4222-8222-000000000001', '11111111-1111-4111-8111-000000000001', 'Ingeniería de Software', 'ingenieria-de-software'),
  ('22222222-2222-4222-8222-000000000002', '11111111-1111-4111-8111-000000000001', 'Ingeniería de Sistemas de Información', 'ingenieria-de-sistemas-de-informacion'),
  ('22222222-2222-4222-8222-000000000003', '11111111-1111-4111-8111-000000000001', 'Ingeniería de Redes y Comunicaciones', 'ingenieria-de-redes-y-comunicaciones'),
  ('22222222-2222-4222-8222-000000000004', '11111111-1111-4111-8111-000000000001', 'Ingeniería Electrónica', 'ingenieria-electronica'),
  ('22222222-2222-4222-8222-000000000005', '11111111-1111-4111-8111-000000000001', 'Ingeniería Mecatrónica', 'ingenieria-mecatronica'),
  ('22222222-2222-4222-8222-000000000006', '11111111-1111-4111-8111-000000000001', 'Ingeniería Industrial', 'ingenieria-industrial'),
  ('22222222-2222-4222-8222-000000000007', '11111111-1111-4111-8111-000000000001', 'Ingeniería Civil', 'ingenieria-civil'),
  ('22222222-2222-4222-8222-000000000008', '11111111-1111-4111-8111-000000000002', 'Psicología', 'psicologia'),
  ('22222222-2222-4222-8222-000000000009', '11111111-1111-4111-8111-000000000003', 'Arquitectura', 'arquitectura'),
  ('22222222-2222-4222-8222-00000000000a', '11111111-1111-4111-8111-000000000004', 'Derecho', 'derecho')
on conflict (id) do nothing;

insert into public.interests (id, name, slug, kind) values
  ('33333333-3333-4333-8333-000000000001', 'Música', 'musica', 'personal'),
  ('33333333-3333-4333-8333-000000000002', 'Cine y series', 'cine-y-series', 'personal'),
  ('33333333-3333-4333-8333-000000000003', 'Deportes', 'deportes', 'personal'),
  ('33333333-3333-4333-8333-000000000004', 'Fútbol', 'futbol', 'personal'),
  ('33333333-3333-4333-8333-000000000005', 'Running', 'running', 'personal'),
  ('33333333-3333-4333-8333-000000000006', 'Gimnasio', 'gimnasio', 'personal'),
  ('33333333-3333-4333-8333-000000000007', 'Videojuegos', 'videojuegos', 'personal'),
  ('33333333-3333-4333-8333-000000000008', 'Anime y manga', 'anime-y-manga', 'personal'),
  ('33333333-3333-4333-8333-000000000009', 'Fotografía', 'fotografia', 'personal'),
  ('33333333-3333-4333-8333-00000000000a', 'Viajes', 'viajes', 'personal'),
  ('33333333-3333-4333-8333-00000000000b', 'Gastronomía', 'gastronomia', 'personal'),
  ('33333333-3333-4333-8333-00000000000c', 'Café', 'cafe', 'personal'),
  ('33333333-3333-4333-8333-00000000000d', 'Lectura', 'lectura', 'personal'),
  ('33333333-3333-4333-8333-00000000000e', 'Arte y museos', 'arte-y-museos', 'personal'),
  ('33333333-3333-4333-8333-00000000000f', 'Moda', 'moda', 'personal'),
  ('33333333-3333-4333-8333-000000000010', 'Sostenibilidad', 'sostenibilidad', 'personal'),
  ('33333333-3333-4333-8333-000000000011', 'Voluntariado', 'voluntariado', 'personal'),
  ('33333333-3333-4333-8333-000000000012', 'Emprendimiento', 'emprendimiento', 'personal'),
  ('33333333-3333-4333-8333-000000000013', 'Idiomas', 'idiomas', 'personal'),
  ('33333333-3333-4333-8333-000000000014', 'Tecnología', 'tecnologia', 'personal'),
  ('33333333-3333-4333-8333-000000000015', 'Startups', 'startups', 'personal'),
  ('33333333-3333-4333-8333-000000000016', 'Debate', 'debate', 'personal'),
  ('33333333-3333-4333-8333-000000000017', 'Podcasts', 'podcasts', 'personal'),
  ('33333333-3333-4333-8333-000000000018', 'K-pop', 'k-pop', 'personal'),
  ('33333333-3333-4333-8333-000000000019', 'Baile', 'baile', 'personal'),
  ('33333333-3333-4333-8333-00000000001a', 'Teatro', 'teatro', 'personal'),
  ('33333333-3333-4333-8333-00000000001b', 'Naturaleza', 'naturaleza', 'personal'),
  ('33333333-3333-4333-8333-00000000001c', 'Astronomía', 'astronomia', 'personal'),
  ('33333333-3333-4333-8333-00000000001d', 'Programación', 'programacion', 'academic'),
  ('33333333-3333-4333-8333-00000000001e', 'Inteligencia artificial', 'inteligencia-artificial', 'academic'),
  ('33333333-3333-4333-8333-00000000001f', 'Ciencia de datos', 'ciencia-de-datos', 'academic'),
  ('33333333-3333-4333-8333-000000000020', 'Ciberseguridad', 'ciberseguridad', 'academic'),
  ('33333333-3333-4333-8333-000000000021', 'Robótica', 'robotica', 'academic'),
  ('33333333-3333-4333-8333-000000000022', 'Matemáticas', 'matematicas', 'academic'),
  ('33333333-3333-4333-8333-000000000023', 'Física', 'fisica', 'academic'),
  ('33333333-3333-4333-8333-000000000024', 'Investigación', 'investigacion', 'academic'),
  ('33333333-3333-4333-8333-000000000025', 'Diseño UX', 'diseno-ux', 'academic'),
  ('33333333-3333-4333-8333-000000000026', 'Innovación', 'innovacion', 'academic'),
  ('33333333-3333-4333-8333-000000000027', 'Derecho corporativo', 'derecho-corporativo', 'academic'),
  ('33333333-3333-4333-8333-000000000028', 'Derechos humanos', 'derechos-humanos', 'academic'),
  ('33333333-3333-4333-8333-000000000029', 'Psicología clínica', 'psicologia-clinica', 'academic'),
  ('33333333-3333-4333-8333-00000000002a', 'Neurociencia', 'neurociencia', 'academic'),
  ('33333333-3333-4333-8333-00000000002b', 'Salud mental', 'salud-mental', 'academic'),
  ('33333333-3333-4333-8333-00000000002c', 'Urbanismo', 'urbanismo', 'academic'),
  ('33333333-3333-4333-8333-00000000002d', 'Construcción', 'construccion', 'academic'),
  ('33333333-3333-4333-8333-00000000002e', 'Gestión de proyectos', 'gestion-de-proyectos', 'academic'),
  ('33333333-3333-4333-8333-00000000002f', 'Marketing', 'marketing', 'academic'),
  ('33333333-3333-4333-8333-000000000030', 'Finanzas', 'finanzas', 'academic'),
  ('33333333-3333-4333-8333-000000000031', 'Liderazgo', 'liderazgo', 'academic'),
  ('33333333-3333-4333-8333-000000000032', 'Oratoria', 'oratoria', 'academic'),
  ('33333333-3333-4333-8333-000000000033', 'Inglés', 'ingles', 'academic'),
  ('33333333-3333-4333-8333-000000000034', 'Francés', 'frances', 'academic')
on conflict (id) do nothing;
