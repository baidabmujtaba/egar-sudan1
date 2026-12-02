ALTER TABLE public.payment_settings
  ADD COLUMN IF NOT EXISTS payment_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS payment_details_visible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS payment_methods text NOT NULL DEFAULT 'تحويل بنكي (بنكك)',
  ADD COLUMN IF NOT EXISTS updated_by uuid;

CREATE OR REPLACE FUNCTION public.set_payment_settings_updated_by()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_by = auth.uid(); NEW.updated_at = now(); RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS set_payment_settings_updated_by ON public.payment_settings;
CREATE TRIGGER set_payment_settings_updated_by BEFORE INSERT OR UPDATE ON public.payment_settings
FOR EACH ROW EXECUTE FUNCTION public.set_payment_settings_updated_by();

DROP FUNCTION IF EXISTS public.get_listing_payment_instructions();
CREATE FUNCTION public.get_listing_payment_instructions()
RETURNS TABLE(bank_name text, account_number text, account_name text, listing_price numeric, currency text, instructions text, payment_required boolean, payment_enabled boolean, payment_details_visible boolean, payment_methods text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT ps.bank_name, ps.account_number, ps.account_name, ps.listing_price, ps.currency, ps.instructions,
    ps.payment_required, ps.payment_enabled, ps.payment_details_visible, ps.payment_methods
  FROM public.payment_settings ps ORDER BY ps.created_at ASC, ps.id ASC LIMIT 1;
END; $$;
REVOKE EXECUTE ON FUNCTION public.get_listing_payment_instructions() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.get_listing_payment_instructions() TO authenticated, service_role;

ALTER TABLE public.properties
  ADD COLUMN IF NOT EXISTS bedrooms smallint,
  ADD COLUMN IF NOT EXISTS bathrooms smallint,
  ADD COLUMN IF NOT EXISTS living_rooms smallint,
  ADD COLUMN IF NOT EXISTS kitchens smallint,
  ADD COLUMN IF NOT EXISTS area_sqm numeric,
  ADD COLUMN IF NOT EXISTS floor_number smallint,
  ADD COLUMN IF NOT EXISTS latitude double precision,
  ADD COLUMN IF NOT EXISTS longitude double precision,
  ADD COLUMN IF NOT EXISTS formatted_address text;

CREATE OR REPLACE FUNCTION public.validate_property_specs()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.bedrooms IS NOT NULL AND (NEW.bedrooms < 0 OR NEW.bedrooms > 50) THEN RAISE EXCEPTION 'Invalid bedrooms'; END IF;
  IF NEW.bathrooms IS NOT NULL AND (NEW.bathrooms < 0 OR NEW.bathrooms > 50) THEN RAISE EXCEPTION 'Invalid bathrooms'; END IF;
  IF NEW.living_rooms IS NOT NULL AND (NEW.living_rooms < 0 OR NEW.living_rooms > 20) THEN RAISE EXCEPTION 'Invalid living rooms'; END IF;
  IF NEW.kitchens IS NOT NULL AND (NEW.kitchens < 0 OR NEW.kitchens > 20) THEN RAISE EXCEPTION 'Invalid kitchens'; END IF;
  IF NEW.area_sqm IS NOT NULL AND (NEW.area_sqm <= 0 OR NEW.area_sqm > 100000) THEN RAISE EXCEPTION 'Invalid area'; END IF;
  IF NEW.floor_number IS NOT NULL AND (NEW.floor_number < -5 OR NEW.floor_number > 200) THEN RAISE EXCEPTION 'Invalid floor'; END IF;
  IF (NEW.latitude IS NULL) <> (NEW.longitude IS NULL) THEN RAISE EXCEPTION 'Latitude and longitude must be set together'; END IF;
  IF NEW.latitude IS NOT NULL AND (NEW.latitude < -90 OR NEW.latitude > 90 OR NEW.longitude < -180 OR NEW.longitude > 180) THEN RAISE EXCEPTION 'Invalid coordinates'; END IF;
  RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS validate_property_specs ON public.properties;
CREATE TRIGGER validate_property_specs BEFORE INSERT OR UPDATE ON public.properties
FOR EACH ROW EXECUTE FUNCTION public.validate_property_specs();

GRANT SELECT (bedrooms, bathrooms, living_rooms, kitchens, area_sqm, floor_number, latitude, longitude, formatted_address) ON public.properties TO anon;

-- Owner profiles
CREATE TABLE public.owner_profiles (
  user_id uuid PRIMARY KEY,
  bio text,
  profile_image text,
  verified boolean NOT NULL DEFAULT false,
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.owner_profiles TO anon;
GRANT SELECT, INSERT, UPDATE ON public.owner_profiles TO authenticated;
GRANT ALL ON public.owner_profiles TO service_role;
ALTER TABLE public.owner_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view owner profiles" ON public.owner_profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Owners create own profile or admins" ON public.owner_profiles FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Owners update own profile or admins" ON public.owner_profiles FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.protect_owner_verification()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    IF TG_OP = 'INSERT' THEN NEW.verified := false; NEW.verified_at := NULL;
    ELSE NEW.verified := OLD.verified; NEW.verified_at := OLD.verified_at; END IF;
  ELSIF TG_OP = 'INSERT' OR NEW.verified IS DISTINCT FROM OLD.verified THEN
    NEW.verified_at := CASE WHEN NEW.verified THEN now() ELSE NULL END;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END; $$;
CREATE TRIGGER protect_owner_verification BEFORE INSERT OR UPDATE ON public.owner_profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_owner_verification();

-- Rental confirmations (review eligibility)
CREATE TABLE public.rental_confirmations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (property_id, tenant_id),
  CHECK (status IN ('pending','confirmed','rejected'))
);
CREATE INDEX rental_confirmations_tenant_idx ON public.rental_confirmations (tenant_id);
CREATE INDEX rental_confirmations_owner_idx ON public.rental_confirmations (owner_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rental_confirmations TO authenticated;
GRANT ALL ON public.rental_confirmations TO service_role;
ALTER TABLE public.rental_confirmations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Parties view rental confirmations" ON public.rental_confirmations FOR SELECT TO authenticated
  USING (tenant_id = (select auth.uid()) OR owner_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Tenants request rental confirmation" ON public.rental_confirmations FOR INSERT TO authenticated
  WITH CHECK (tenant_id = (select auth.uid()) AND status = 'pending');
CREATE POLICY "Owners or admins decide confirmations" ON public.rental_confirmations FOR UPDATE TO authenticated
  USING (owner_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK (owner_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Tenants cancel pending or admins delete" ON public.rental_confirmations FOR DELETE TO authenticated
  USING ((tenant_id = (select auth.uid()) AND status = 'pending') OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.prepare_rental_confirmation()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _owner uuid;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT user_id INTO _owner FROM public.properties WHERE id = NEW.property_id AND status = 'approved';
    IF _owner IS NULL THEN RAISE EXCEPTION 'Property not available'; END IF;
    IF _owner = NEW.tenant_id THEN RAISE EXCEPTION 'Owners cannot confirm their own rental'; END IF;
    NEW.owner_id := _owner; NEW.status := 'pending';
  ELSE
    NEW.property_id := OLD.property_id; NEW.tenant_id := OLD.tenant_id; NEW.owner_id := OLD.owner_id;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.prepare_rental_confirmation() FROM public, anon, authenticated;
CREATE TRIGGER prepare_rental_confirmation BEFORE INSERT OR UPDATE ON public.rental_confirmations
FOR EACH ROW EXECUTE FUNCTION public.prepare_rental_confirmation();

-- Reviews
CREATE TABLE public.property_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  reviewer_id uuid NOT NULL,
  rating smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  cleanliness_rating smallint NOT NULL CHECK (cleanliness_rating BETWEEN 1 AND 5),
  location_rating smallint NOT NULL CHECK (location_rating BETWEEN 1 AND 5),
  accuracy_rating smallint NOT NULL CHECK (accuracy_rating BETWEEN 1 AND 5),
  communication_rating smallint NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
  comment text CHECK (comment IS NULL OR char_length(comment) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (property_id, reviewer_id)
);
CREATE INDEX property_reviews_reviewer_idx ON public.property_reviews (reviewer_id);
CREATE INDEX property_reviews_property_idx ON public.property_reviews (property_id, created_at DESC);
GRANT SELECT ON public.property_reviews TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.property_reviews TO authenticated;
GRANT ALL ON public.property_reviews TO service_role;
ALTER TABLE public.property_reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read reviews" ON public.property_reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Confirmed tenants write reviews" ON public.property_reviews FOR INSERT TO authenticated
  WITH CHECK (reviewer_id = (select auth.uid()) AND property_id IN (
    SELECT rc.property_id FROM public.rental_confirmations rc WHERE rc.tenant_id = (select auth.uid()) AND rc.status = 'confirmed'));
CREATE POLICY "Reviewers edit own reviews" ON public.property_reviews FOR UPDATE TO authenticated
  USING (reviewer_id = (select auth.uid())) WITH CHECK (reviewer_id = (select auth.uid()));
CREATE POLICY "Reviewers or admins delete reviews" ON public.property_reviews FOR DELETE TO authenticated
  USING (reviewer_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.lock_review_identity()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.property_id := OLD.property_id; NEW.reviewer_id := OLD.reviewer_id; NEW.created_at := OLD.created_at; NEW.updated_at := now(); RETURN NEW; END; $$;
CREATE TRIGGER lock_review_identity BEFORE UPDATE ON public.property_reviews
FOR EACH ROW EXECUTE FUNCTION public.lock_review_identity();

-- Public read helpers
CREATE OR REPLACE FUNCTION public.get_property_reviews(_property_id uuid)
RETURNS TABLE(id uuid, reviewer_id uuid, reviewer_name text, reviewer_image text, rating smallint, cleanliness_rating smallint, location_rating smallint, accuracy_rating smallint, communication_rating smallint, comment text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT r.id, r.reviewer_id, COALESCE(NULLIF(p.full_name, ''), 'مستأجر'), o.profile_image,
    r.rating, r.cleanliness_rating, r.location_rating, r.accuracy_rating, r.communication_rating, r.comment, r.created_at
  FROM public.property_reviews r
  JOIN public.properties pr ON pr.id = r.property_id AND pr.status = 'approved'
  LEFT JOIN public.profiles p ON p.user_id = r.reviewer_id
  LEFT JOIN public.owner_profiles o ON o.user_id = r.reviewer_id
  WHERE r.property_id = _property_id
  ORDER BY r.created_at DESC
  LIMIT 200;
$$;
GRANT EXECUTE ON FUNCTION public.get_property_reviews(uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.get_owner_public_profile(_user_id uuid)
RETURNS TABLE(user_id uuid, full_name text, role app_role, member_since timestamptz, bio text, profile_image text, verified boolean, listings_count integer, average_rating numeric, reviews_count integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.user_id, p.full_name, p.role, p.created_at, o.bio, o.profile_image, COALESCE(o.verified, false),
    (SELECT count(*)::int FROM public.properties x WHERE x.user_id = p.user_id AND x.status = 'approved')
      + (SELECT count(*)::int FROM public.shared_housing x WHERE x.user_id = p.user_id AND x.status = 'approved')
      + (SELECT count(*)::int FROM public.dormitories x WHERE x.user_id = p.user_id AND x.status = 'approved'),
    (SELECT round(avg(r.rating)::numeric, 2) FROM public.property_reviews r JOIN public.properties x ON x.id = r.property_id WHERE x.user_id = p.user_id),
    (SELECT count(*)::int FROM public.property_reviews r JOIN public.properties x ON x.id = r.property_id WHERE x.user_id = p.user_id)
  FROM public.profiles p
  LEFT JOIN public.owner_profiles o ON o.user_id = p.user_id
  WHERE p.user_id = _user_id
    AND EXISTS (SELECT 1 FROM public.properties x WHERE x.user_id = p.user_id AND x.status = 'approved'
                UNION ALL SELECT 1 FROM public.shared_housing x WHERE x.user_id = p.user_id AND x.status = 'approved'
                UNION ALL SELECT 1 FROM public.dormitories x WHERE x.user_id = p.user_id AND x.status = 'approved');
$$;
GRANT EXECUTE ON FUNCTION public.get_owner_public_profile(uuid) TO anon, authenticated, service_role;