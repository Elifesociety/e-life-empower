CREATE TABLE public.ward_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  panchayath_id uuid NOT NULL REFERENCES public.panchayaths(id) ON DELETE CASCADE,
  ward_number text NOT NULL,
  service_category text NOT NULL,
  title text NOT NULL,
  contact_name text,
  mobile text NOT NULL,
  details text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.ward_services TO anon;
GRANT SELECT ON public.ward_services TO authenticated;
GRANT ALL ON public.ward_services TO service_role;
ALTER TABLE public.ward_services ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active ward services"
  ON public.ward_services
  FOR SELECT
  TO anon, authenticated
  USING (is_active = true);
CREATE INDEX idx_ward_services_panchayath_ward_active
  ON public.ward_services (panchayath_id, ward_number, is_active);
CREATE TRIGGER set_ward_services_updated_at
  BEFORE UPDATE ON public.ward_services
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();