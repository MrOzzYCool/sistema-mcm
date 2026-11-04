-- ============================================================
-- Módulo Actualización: Campo fecha_pago en solicitudes
-- ------------------------------------------------------------
-- Añade la columna `fecha_pago` a la tabla `solicitudes` para
-- registrar la fecha real del pago del alumno en las solicitudes
-- de actualización. Actualmente solo existe `created_at`, que
-- corresponde a la fecha de creación de la solicitud y no a la
-- fecha en que se realizó el pago. Esta nueva columna se edita
-- manualmente desde el panel de Actualización (modal "Editar
-- docs") y alimenta el corte mensual de contabilidad.
--
-- ⚠️ IMPORTANTE: El usuario debe ejecutar este script en Supabase
--    (SQL Editor o CLI) ANTES del deploy de la aplicación.
--
-- Esta migración es idempotente y segura de re-ejecutar.
-- ============================================================

-- ============================================================
-- 1. Nueva columna
-- ============================================================

ALTER TABLE solicitudes ADD COLUMN IF NOT EXISTS fecha_pago timestamptz;

COMMENT ON COLUMN solicitudes.fecha_pago IS 'Fecha real del pago del alumno (para el corte mensual de contabilidad). Se edita manualmente desde el panel de Actualización.';

-- ============================================================
-- NOTAS IMPORTANTES:
-- - `fecha_pago` es nullable: las solicitudes existentes y las
--   que aún no tienen fecha de pago registrada quedan en NULL.
-- - Se actualiza desde el modal "Editar docs" del módulo de
--   Actualización junto con los documentos del trámite.
-- ============================================================
