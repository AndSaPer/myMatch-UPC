# myMatch-UPC

Plataforma web universitaria para estudiantes de pregrado de la UPC (Perú). Permite **encontrar compañeros de estudio, conocer personas de otras carreras y compartir intereses** mediante tarjetas de perfil, filtros y solicitudes de conexión que solo se concretan cuando **ambas personas** aceptan.

> **Alcance de esta versión (MVP):** interfaz completa, autenticación con Supabase Auth, perfil editable, Descubrir con filtros, solicitudes y conexiones mutuas, bloqueo, reportes y solicitud de eliminación de cuenta.
> **No incluye todavía:** chat privado, videollamadas, pagos, publicidad, app móvil nativa ni funciones de citas/románticas.

---

## 1. Inicio rápido

Requisitos: **Node.js 20 o superior** (probado con Node 26) y npm.

```bash
npm install
npm run dev
```

Abre la URL que muestra la terminal (por defecto `http://localhost:5173`).

> En Windows, si PowerShell bloquea `npm.ps1`, usa `npm.cmd run dev`, `npm.cmd run build`, etc.

### Scripts disponibles

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo con recarga en vivo. |
| `npm run build` | Verifica tipos (`tsc --noEmit`) y genera la versión de producción en `dist/`. |
| `npm run preview` | Sirve la carpeta `dist/` para probar la build. |
| `npm run typecheck` | Solo verifica los tipos de TypeScript. |

---

## 2. Dos modos de funcionamiento

### A. Modo demostración local (sin configurar nada)

Si no existe un archivo `.env` con credenciales de Supabase, la app arranca en **modo demostración**. Desde las pantallas de login o registro verás el botón **«Explorar demostración»**.

- Usa perfiles **ficticios** guardados solo en el `localStorage` de tu navegador.
- **No crea cuentas reales ni gestiona contraseñas**: la autenticación real solo existe con Supabase.
- Sirve para probar toda la interfaz y las reglas de negocio (filtrar, «Me interesa», «Pasar», aceptar/rechazar, bloquear, editar perfil, etc.).
- Una franja violeta en la parte superior recuerda en todo momento que estás en modo demostración.
- Para reiniciar los datos de la demo, sal de la demo y borra las claves `mymatch.demo.*` del almacenamiento local del navegador.

### B. Modo real con Supabase

Sigue los pasos de la siguiente sección. Cuando el archivo `.env` tenga `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`, la app usará Supabase automáticamente y el modo demostración dejará de ofrecerse.

---

## 3. Configurar Supabase paso a paso

### 3.1 Crear el proyecto

1. Entra a [supabase.com](https://supabase.com) y crea un proyecto nuevo.
2. Espera a que termine la provisión de la base de datos.

### 3.2 Crear las tablas y el catálogo

1. En el panel de Supabase abre **SQL Editor → New query**.
2. Pega el contenido completo de [`supabase/schema.sql`](supabase/schema.sql) y pulsa **Run**. El script es idempotente (puedes volver a ejecutarlo sin borrar datos).
3. Crea otra consulta, pega [`supabase/seed.sql`](supabase/seed.sql) y pulsa **Run**. Esto carga las 4 facultades, 10 carreras y 52 intereses que usa la app.

El esquema crea y protege:

- `profiles`, `profile_private` (fecha de nacimiento, visible solo para su dueño), `faculties`, `careers`, `interests`, `profile_interests`
- `connection_requests`, `connections`, `blocks`, `reports`, `account_deletion_requests`
- `app_settings` (dominios de correo permitidos)
- la vista pública `profile_cards` (sin correo ni fecha de nacimiento; la edad se calcula en el servidor con `public_age()` y solo aparece si el estudiante activó «Mostrar mi edad»)
- las funciones RPC `send_connection_request`, `respond_connection_request`, `block_user` y las auxiliares de RLS `is_blocked_between`, `can_view_profile`
- el bucket público `avatars` de Storage con políticas por carpeta de usuario
- un trigger en `auth.users` que rechaza correos de dominios no autorizados

### 3.3 Configurar Auth

1. **Authentication → URL Configuration**:
   - *Site URL*: `http://localhost:5173` (en producción, la URL real de tu dominio).
   - *Redirect URLs* (agrega una por línea):
     - `http://localhost:5173/auth/callback` (verificación de correo)
     - `http://localhost:5173/restablecer` (recuperación de contraseña)
     - Las equivalentes con tu dominio de producción.
2. **Authentication → Providers → Email**: deja habilitado *Email* y *Confirm email*.
3. **Authentication → Emails**: revisa las plantillas. Con la plantilla por defecto de *Confirm signup* y *Reset password* es suficiente; Supabase añade `redirect_to` automáticamente. Para un piloto real configura tu propio **SMTP** (Authentication → SMTP Settings), porque el servicio de correo integrado tiene límites estrictos de envío.

### 3.4 Conectar el frontend

1. Copia `.env.example` como `.env` en la raíz del proyecto.
2. En Supabase entra a **Project Settings → API** y copia:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon / public key** → `VITE_SUPABASE_ANON_KEY`
3. **Nunca uses la `service_role` key en el frontend.** Esa clave salta todas las políticas RLS y solo debe vivir en el servidor o en funciones administrativas.
4. Reinicia `npm run dev`.

### 3.5 Dominios institucionales configurables

Hay dos lugares que deben coincidir:

- **Frontend:** `VITE_ALLOWED_EMAIL_DOMAINS` en `.env` (por defecto `upc.edu.pe`; acepta varios separados por coma, p. ej. `upc.edu.pe,upc.edu.pe.pe`).
- **Base de datos:** tabla `public.app_settings`, clave `allowed_email_domains`. El trigger de `auth.users` usa este valor, así que aunque alguien se salte la validación del formulario, Supabase rechazará el registro.

Para cambiarlo en Supabase:

```sql
update public.app_settings
set value = 'upc.edu.pe,otro-dominio.edu.pe', updated_at = now()
where key = 'allowed_email_domains';
```

> **Importante:** verificar el correo acredita únicamente que la persona tiene acceso a esa cuenta institucional. **No confirma que esté matriculada actualmente** ni implica vínculo oficial con la UPC. Así se aclara en la landing, en el registro y en la configuración.

---

## 4. Qué incluye la aplicación

| Módulo | Ruta | Descripción |
| --- | --- | --- |
| Landing | `/` | Presentación, funciones, cómo funciona, facultades, seguridad, FAQ y llamados a la acción. |
| Registro | `/registro` | Correo institucional, contraseña con confirmación y validaciones; envía verificación por correo. |
| Inicio de sesión | `/login` | Correo y contraseña; manejo de errores traducidos y acceso a la demo si no hay Supabase. |
| Recuperar contraseña | `/recuperar` | Envía enlace de recuperación. |
| Nueva contraseña | `/restablecer` | Valida el enlace y actualiza la contraseña; cierra la sesión temporal al terminar. |
| Verificación de correo | `/verificar-correo` | Instrucciones y reenvío con temporizador de 60 s. |
| Retorno de verificación | `/auth/callback` | Detecta la sesión de Supabase y redirige a onboarding o Descubrir. |
| Completar perfil | `/onboarding` | Formulario por secciones (siempre obligatorio antes de usar la app). |
| Descubrir | `/descubrir` | Tarjetas de estudiantes con búsqueda por nombre, filtros (facultad, carrera, campus, intereses, modalidad), «Me interesa», «Pasar» y perfil completo con reportar/bloquear. |
| Conexiones | `/conexiones` | Pestañas de solicitudes recibidas, enviadas y conexiones aceptadas, con aceptar, rechazar y cancelar. |
| Mi perfil | `/perfil` | Vista previa pública y resumen de privacidad. |
| Editar perfil | `/perfil/editar` | Edición de todos los campos, foto, intereses y privacidad. |
| Configuración | `/configuracion` | Privacidad (aparecer en Descubrir, mostrar edad), usuarios bloqueados, cerrar sesión y solicitar eliminación de cuenta. |

### Reglas de negocio implementadas

- **Conexión mutua:** una conexión solo existe cuando el receptor acepta la solicitud. La creación de la conexión ocurre en la misma transacción que la aceptación (`respond_connection_request`).
- **Sin duplicados:** un índice único parcial impide dos solicitudes pendientes entre la misma pareja, incluso en direcciones opuestas. La UI también deshabilita acciones mientras hay una operación en curso.
- **«Pasar»:** el perfil descartado se recuerda en el navegador por usuario (`localStorage`) y deja de aparecer en Descubrir; se puede revertir con «Volver a mostrar perfiles pasados».
- **Bloqueo:** oculta los perfiles en ambas direcciones en Descubrir, Conexiones y solicitudes, cancela solicitudes pendientes y se puede revertir desde Configuración.
- **Privacidad:** el correo nunca se incluye en la vista pública; la fecha de nacimiento solo la lee su dueño; la edad se calcula en la vista `profile_cards` y solo se expone si `show_age = true`; quien no aparece en Descubrir no recibe solicitudes nuevas, pero sus conexiones y solicitudes existentes siguen viéndose (la función `can_view_profile` de RLS lo controla).
- **Reportes:** se guardan con estado `open` y solo los ve quien reporta (el equipo administrador los revisa con `service_role` desde el panel de Supabase).
- **Eliminación de cuenta:** se registra una solicitud (`account_deletion_requests`) con una sola solicitud pendiente por usuario. El borrado efectivo de `auth.users` lo realiza el equipo administrador (al borrar el usuario, `on delete cascade` limpia sus datos).

---

## 5. Estructura del proyecto

```text
myMatch-UPC/
├─ index.html
├─ .env.example
├─ supabase/
│  ├─ schema.sql          # tablas, RLS, RPC, triggers y storage
│  └─ seed.sql            # facultades, carreras e intereses
└─ src/
   ├─ main.tsx            # punto de entrada (Router + Toast + Auth)
   ├─ App.tsx             # definición de rutas y protección
   ├─ index.css           # Tailwind + utilidades de diseño
   ├─ config/
   │  ├─ env.ts           # variables de entorno públicas
   │  └─ catalog.ts       # facultades, carreras, campus, intereses, modalidades
   ├─ types/index.ts      # tipos de dominio
   ├─ lib/
   │  ├─ supabase.ts      # cliente Supabase
   │  ├─ validation.ts    # esquemas Zod de todos los formularios
   │  └─ utils.ts         # utilidades (fechas, edad, imágenes, dominios)
   ├─ services/
   │  ├─ types.ts         # contrato Repository
   │  ├─ supabaseRepository.ts  # implementación real
   │  ├─ localRepository.ts     # demostración local (localStorage)
   │  └─ index.ts         # elige el backend según el entorno
   ├─ context/
   │  ├─ AuthContext.tsx  # sesión + perfil + estado de carga
   │  └─ ToastContext.tsx # notificaciones
   ├─ hooks/              # useAuth, useDebouncedValue, usePassedProfiles
   ├─ data/demoSeed.ts    # perfiles ficticios SOLO para la demo
   ├─ components/
   │  ├─ ui/              # Button, Field, Avatar, Modal, Tabs, Toggle…
   │  ├─ layout/          # PublicLayout, AppShell, Guards
   │  ├─ auth/            # AuthShell, DemoAccess
   │  ├─ profile/         # ProfileForm, ProfileBits
   │  ├─ discover/        # StudentCard, FiltersPanel, ProfileDetailModal
   │  ├─ connections/     # RequestCard, ConnectionCard
   │  └─ safety/          # ReportModal
   └─ pages/              # Landing, auth/*, Onboarding, Discover, Connections,
                          # Profile, EditProfile, Settings, NotFound
```

### Cómo agregar una facultad o carrera

1. Añádela en `src/config/catalog.ts` con un UUID nuevo (facultad) o el `facultyId` correspondiente (carrera).
2. Inserta la misma fila en Supabase (o agrega la sentencia a `supabase/seed.sql`).
3. Si agregas un campus nuevo, actualiza `CAMPUSES` en el catálogo **y** la restricción `check` de la columna `campus` en `profiles`.

---

## 6. Notas de seguridad

- **RLS activado** en todas las tablas. Los catálogos son de solo lectura para los clientes; las escrituras solo ocurren desde el panel o `service_role`.
- **`connections` no tiene política de inserción**: solo la función `respond_connection_request` (security definer) puede crear conexiones, y únicamente el receptor de una solicitud pendiente puede invocarla.
- **`profile_cards` usa `security_invoker`**: hereda las políticas de `profiles` (función `can_view_profile`) y nunca expone `birth_date` ni correo.
- **Solicitudes, conexiones y bloqueos solo por RPC:** no existen políticas de `INSERT` en `connection_requests`, `connections` ni `blocks`, ni de `UPDATE` para el receptor de una solicitud; las solicitudes se crean con `send_connection_request`, se responden con `respond_connection_request` y los bloqueos se crean con `block_user`. Lo único directo es cancelar una solicitud propia pendiente y desbloquear un bloqueo propio.
- **`profile_private`:** la fecha de nacimiento está en una tabla aparte con RLS de solo dueño; `public_age()` (security definer) solo devuelve la edad si quien consulta puede ver el perfil y `show_age = true`.
- Los reportes y solicitudes de eliminación no pueden editarse ni borrarse desde el frontend.
- Los formularios validan en el cliente con Zod; la base de datos repite las validaciones críticas con `check`, triggers y funciones.
- La sesión se guarda con la persistencia estándar de Supabase Auth. Las contraseñas nunca pasan por tablas propias.

---

## 7. Comprobaciones realizadas

Resultados reales de la última pasada (17/12/2026), con la app corriendo en `http://localhost:5173`:

### Compilación

- `npm run typecheck`: **0 errores** (`tsc --noEmit`).
- `npm run build`: **correcto** — 1698 módulos, `dist/index.html` 1.07 kB, CSS 46.05 kB (gzip 8.44 kB), JS 793.79 kB (gzip 222.91 kB). Vite muestra solo un aviso de tamaño de chunk (> 500 kB); no es un error.

### Flujo de demostración en navegador (modo local, perfiles ficticios)

Probado con el navegador integrado (escritorio ~1004 px) y con Microsoft Edge headless a 390 × 844 px (móvil):

- **Landing y rutas públicas:** `/`, `/login`, `/registro`, `/recuperar`, `/restablecer`, `/verificar-correo`, `/auth/callback` y 404 (`/ruta-que-no-existe` muestra «No encontramos esta página»). Sin errores de consola.
- **Registro:** el formulario vacío muestra los 4 mensajes de validación; un correo que no es `@upc.edu.pe` muestra «Usa tu correo institucional de la UPC…»; con datos válidos en modo demo avisa que la demo no crea cuentas reales. El aviso «verificar el correo no confirma matrícula vigente» aparece en registro y landing.
- **Acceso demo:** «Explorar demostración» → `/descubrir` con 7 tarjetas y franja de «Modo demostración».
- **Descubrir:** «Me interesa» y «Pasar» retiran la tarjeta (7 → 5). Filtro por facultad Psicología deja 1 resultado. El modal de perfil muestra intereses, «Reportar perfil», «Bloquear usuario», «Pasar» y «Me interesa».
- **Conexiones:** pestañas Recibidas / Enviadas / Mis conexiones; «Aceptar» crea la conexión y muestra el aviso «¡Nueva conexión!»; «Rechazar» y «Cancelar» pasan la solicitud al historial. Desde una conexión, el modal solo ofrece Reportar, Bloquear y Cerrar.
- **Seguridad:** reporte enviado con motivo y detalle; bloqueo con confirmación oculta a la persona de Conexiones y la lista en Configuración; desbloqueo la quita de la lista. Los datos quedan en `localStorage` (`mymatch.demo.state.v1`), no se envía nada a un servidor.
- **Configuración:** el interruptor «Mostrar mi edad» persiste en `localStorage` y se revierte correctamente; la solicitud de eliminación de cuenta queda registrada y el botón pasa a «Solicitud enviada».
- **Perfil y edición:** la vista previa muestra nombre, edad, facultad, carrera, intereses y privacidad. En edición, cambiar de facultad reinicia la carrera y limita las opciones a esa facultad; guardar con carrera vacía muestra «Selecciona tu carrera.»; al completar los datos redirige a `/perfil` con los cambios persistidos (nombre, carrera, ciclo 7, campus Villa, biografía e intereses).
- **Guards:** con `onboardingCompleted = false` la ruta `/descubrir` redirige a `/onboarding`; al guardar el formulario vuelve a `/descubrir`. Al cerrar sesión, `/conexiones` redirige a `/login`.
- **Móvil (390 × 844):** sin desbordamiento horizontal en landing, login, registro, Descubrir, Conexiones, Perfil, Editar, Configuración y 404. El menú hamburguesa de la landing abre y muestra sus enlaces; el panel de filtros de Descubrir abre; las pestañas de Conexiones se acomodan en dos filas sin cortarse.

### Lo que NO se pudo probar

- **Supabase real (Auth, RLS, RPC, Storage, correos):** no había credenciales ni CLI de Supabase en el entorno, así que `supabase/schema.sql` y `supabase/seed.sql` no se ejecutaron contra una base de datos real. Su sintaxis y políticas se revisaron a mano, pero la primera ejecución real debe hacerse siguiendo la sección 3 y verificando los flujos de registro, verificación y conexión entre dos cuentas.

---

## 8. Próximos pasos sugeridos

1. **Mensajería** entre conexiones aceptadas (segunda versión).
2. **Panel de administración** (idealmente con `service_role` en un backend aparte) para revisar `reports`, procesar `account_deletion_requests` y moderar perfiles.
3. Notificaciones por correo de nuevas solicitudes (Edge Functions + SMTP propio).
4. Más facultades y carreras.
5. Pruebas automatizadas (Vitest + Playwright) y despliegue (Vercel/Netlify) con las variables de entorno de producción.
