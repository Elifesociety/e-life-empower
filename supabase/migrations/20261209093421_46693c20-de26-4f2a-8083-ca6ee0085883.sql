CREATE TABLE public.agent_registration_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  target_role text NOT NULL REFERENCES public.pennyekart_agent_roles(key),
  panchayath_id uuid REFERENCES public.panchayaths(id),
  is_active boolean NOT NULL DEFAULT false,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.agent_registration_campaigns TO service_role;
ALTER TABLE public.agent_registration_campaigns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages agent registration campaigns" ON public.agent_registration_campaigns FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE TRIGGER update_agent_registration_campaigns_updated_at BEFORE UPDATE ON public.agent_registration_campaigns FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TABLE public.agent_registration_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.agent_registration_campaigns(id) ON DELETE CASCADE,
  question_text text NOT NULL,
  question_type text NOT NULL DEFAULT 'text',
  options jsonb,
  is_required boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.agent_registration_questions TO service_role;
ALTER TABLE public.agent_registration_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages agent registration questions" ON public.agent_registration_questions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX agent_registration_questions_campaign_order_idx ON public.agent_registration_questions (campaign_id, sort_order);
CREATE TRIGGER update_agent_registration_questions_updated_at BEFORE UPDATE ON public.agent_registration_questions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

CREATE TABLE public.agent_registration_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid NOT NULL REFERENCES public.agent_registration_campaigns(id) ON DELETE RESTRICT,
  applicant_name text NOT NULL,
  applicant_mobile text NOT NULL,
  panchayath_id uuid NOT NULL REFERENCES public.panchayaths(id),
  ward text NOT NULL,
  parent_agent_id uuid REFERENCES public.pennyekart_agents(id),
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending',
  admin_note text,
  reviewed_by uuid,
  approved_agent_id uuid REFERENCES public.pennyekart_agents(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT agent_registration_submissions_campaign_mobile_unique UNIQUE (campaign_id, applicant_mobile)
);
GRANT ALL ON public.agent_registration_submissions TO service_role;
ALTER TABLE public.agent_registration_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Service role manages agent registration submissions" ON public.agent_registration_submissions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE INDEX agent_registration_submissions_campaign_status_created_idx ON public.agent_registration_submissions (campaign_id, status, created_at DESC);
CREATE TRIGGER update_agent_registration_submissions_updated_at BEFORE UPDATE ON public.agent_registration_submissions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();