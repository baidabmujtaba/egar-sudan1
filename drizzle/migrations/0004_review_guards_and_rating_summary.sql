DROP POLICY "Confirmed tenants write reviews" ON public.property_reviews;
CREATE POLICY "Confirmed tenants write reviews" ON public.property_reviews FOR INSERT TO authenticated
WITH CHECK (reviewer_id = (select auth.uid()) AND (select public.has_role((select auth.uid()), 'tenant')) AND property_id IN (
  SELECT rc.property_id FROM public.rental_confirmations rc WHERE rc.tenant_id = (select auth.uid()) AND rc.status = 'confirmed'));
DROP POLICY "Anyone can read reviews" ON public.property_reviews;
CREATE POLICY "Anyone can read approved property reviews" ON public.property_reviews FOR SELECT TO anon, authenticated
USING (property_id IN (SELECT p.id FROM public.properties p WHERE p.status = 'approved'));
CREATE FUNCTION public.get_property_rating_summary(_property_id uuid)
RETURNS TABLE(review_count bigint, average_rating numeric, cleanliness numeric, location numeric, accuracy numeric, communication numeric)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
SELECT count(*), round(avg(r.rating),2), round(avg(r.cleanliness_rating),2), round(avg(r.location_rating),2), round(avg(r.accuracy_rating),2), round(avg(r.communication_rating),2)
FROM public.property_reviews r JOIN public.properties p ON p.id = r.property_id AND p.status = 'approved'
WHERE r.property_id = _property_id;
$$;
GRANT EXECUTE ON FUNCTION public.get_property_rating_summary(uuid) TO anon, authenticated, service_role;
CREATE OR REPLACE FUNCTION public.validate_payment_amount()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN IF NEW.listing_price < 0 OR NEW.listing_price = 'NaN'::numeric THEN RAISE EXCEPTION 'Payment amount must be nonnegative'; END IF; RETURN NEW; END; $$;
CREATE TRIGGER validate_payment_amount BEFORE INSERT OR UPDATE ON public.payment_settings FOR EACH ROW EXECUTE FUNCTION public.validate_payment_amount();