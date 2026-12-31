-- PostgreSQL 15+. Apply after reviewing the read-only duplicate audit.
-- Keep this migration in Git. Prisma's model does not express this index.
CREATE FUNCTION public.application_key(value text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT lower(btrim(regexp_replace(coalesce(value, ''), '[[:space:]]+', ' ', 'g')))
$$;

-- Bound the URL part of the key even for long tracking URLs.
CREATE UNIQUE INDEX "Applications_exact_unique"
ON public."Applications" (
  "userId",
  public.application_key("company"),
  public.application_key("position"),
  public.application_key("location"),
  "appliedDate",
  md5(btrim(coalesce("jobUrl", '')))
) NULLS NOT DISTINCT;
