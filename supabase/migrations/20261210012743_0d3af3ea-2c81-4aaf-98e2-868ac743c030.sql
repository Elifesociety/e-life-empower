CREATE TABLE public.agent_registration_applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  applicant_name text NOT NULL,
  applicant_mobile text NOT NULL,
  applicant_age integer NOT NULL,
  education_qualification text NOT NULL,
  panchayath_id uuid NOT NULL REFERENCES public.panchayaths(id),
  ward text NOT NULL,
  role text NOT NULL REFERENCES public.pennyekart_agent_roles(key),
  parent_agent_id uuid REFERENCES public.pennyekart_agents(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  approved_agent_id uuid REFERENCES public.pennyekart_agents(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.agent_registration_applications TO service_role;
ALTER TABLE public.agent_registration_applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages agent registration applications" ON public.agent_registration_applications FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE UNIQUE INDEX agent_registration_applications_active_mobile_uidx ON public.agent_registration_applications (applicant_mobile) WHERE status IN ('pending', 'approved');
CREATE INDEX agent_registration_applications_status_created_idx ON public.agent_registration_applications (status, created_at DESC);
CREATE TRIGGER update_agent_registration_applications_updated_at BEFORE UPDATE ON public.agent_registration_applications FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();