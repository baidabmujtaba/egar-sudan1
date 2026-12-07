import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Navigate, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SpecificationInputs from "@/components/property/SpecificationInputs";
import PropertyMap, { type MapLocation } from "@/components/property/PropertyMap";
import { googleMapsUrl, paymentIsVisible, receiptIsRequired, specificationPayload } from "@/lib/property-features";
import ImageUpload from "@/components/ImageUpload";
import Navbar from "@/components/Navbar";
import { toast } from "sonner";
import { Loader2, Video, X, Landmark, Receipt } from "lucide-react";

export default function AddProperty() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const receiptPreview = useMemo(() => (receipt ? URL.createObjectURL(receipt) : null), [receipt]);
  useEffect(() => {
    return () => { if (receiptPreview) URL.revokeObjectURL(receiptPreview); };
  }, [receiptPreview]);
  const videoPreview = useMemo(() => (video ? URL.createObjectURL(video) : null), [video]);
  useEffect(() => {
    return () => { if (videoPreview) URL.revokeObjectURL(videoPreview); };
  }, [videoPreview]);
  const [specs, setSpecs] = useState<Record<string,string>>({});
  const [locationUrl, setLocationUrl] = useState("");
  const [mapLocation, setMapLocation] = useState<MapLocation>({latitude:null,longitude:null,formatted_address:""});
  const { data: pay = null } = useQuery({
    queryKey: ["listing-payment-instructions", user?.id],
    enabled: !authLoading && Boolean(user?.id),
    refetchInterval: 15000,
    refetchOnWindowFocus: true,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_listing_payment_instructions").maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const [form, setForm] = useState({
    title: "", price: "", location: "", description: "", phone_number: "", property_type: "شقة", currency: "SDG", rental_period: "شهري",
  });


  if (authLoading) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!user) {
    return <Navigate to="/register" replace state={{ from: "/add-property" }} />;
  }

  const uploadImage = async (file: File): Promise<string> => {
    if (!user) throw new Error("Not authenticated");
    const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
    const { error } = await supabase.storage.from("property-images").upload(fileName, file);
    if (error) throw error;
    const { data } = supabase.storage.from("property-images").getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return toast.error("يجب تسجيل الدخول أولاً");
    const sharedLocation = locationUrl.trim() ? googleMapsUrl(locationUrl) : null;
    if (locationUrl.trim() && !sharedLocation) return toast.error("أدخل رابطًا صحيحًا من خرائط Google");
    if (!form.location.trim() && !sharedLocation) return toast.error("أدخل الموقع أو رابط خرائط Google");
    if (images.length < 5 && !video) {
      return toast.error("يجب رفع 5 صور على الأقل أو فيديو واحد للعقار");
    }
    if (receiptIsRequired(pay) && !receipt) {
      return toast.error("يجب إرفاق صورة إشعار الدفع");
    }

    setLoading(true);
    try {
      const specifications = specificationPayload(specs);
      let videoUrl: string | null = null;
      if (video) {
        if (video.size > 50 * 1024 * 1024) {
          toast.error("حجم الفيديو يجب أن يكون أقل من 50 ميجا");
          setLoading(false);
          return;
        }
        videoUrl = await uploadImage(video);
      }
      const receiptUrl = receipt ? await uploadImage(receipt) : null;
      const { data: property, error } = await supabase
        .from("properties")
        .insert({
          ...specifications,
          ...mapLocation,
          formatted_address: sharedLocation || mapLocation.formatted_address,
          title: form.title,
          price: Number(form.price),
          location: form.location.trim() || sharedLocation || "",
          description: form.description,
          phone_number: form.phone_number,
          property_type: form.property_type,
          currency: form.currency,
          rental_period: form.rental_period,
          user_id: user.id,
          status: "pending",
          video_url: videoUrl,
          payment_receipt_url: receiptUrl,
        })
        .select()
        .single();

      if (error) throw error;

      for (const file of images) {
        const url = await uploadImage(file);
        await supabase.from("property_images").insert({
          property_id: property.id,
          image_url: url,
        });
      }

      toast.success("تم إضافة العقار بنجاح! سيتم مراجعته من الإدارة.");
      navigate("/dashboard");
    } catch (err: any) {
      console.error("Add property error:", err);
      toast.error(err.message || "حدث خطأ أثناء إضافة العقار");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container py-8 max-w-lg">
        <Card>
          <CardHeader>
            <CardTitle>إضافة عقار جديد</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">عنوان العقار</label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">السعر</label>
                <div className="flex gap-2">
                  <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="flex-1" />
                  <Select value={form.currency} onValueChange={(v) => setForm({ ...form, currency: v })}>
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SDG">ج.س</SelectItem>
                      <SelectItem value="USD">دولار</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الموقع</label>
                <Input aria-label="الموقع" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required={!locationUrl.trim()} />
              </div>
              <div>
                <label htmlFor="property-location-url" className="block text-sm font-medium mb-1">رابط الموقع في خرائط Google (اختياري)</label>
                <Input id="property-location-url" type="url" dir="ltr" placeholder="https://maps.app.goo.gl/..." value={locationUrl} onChange={(e) => setLocationUrl(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">نوع العقار</label>
                <Select value={form.property_type} onValueChange={(v) => setForm({ ...form, property_type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="شقة">شقة</SelectItem>
                    <SelectItem value="عمارة">عمارة</SelectItem>
                    <SelectItem value="شاغر">شاغر</SelectItem>
                    <SelectItem value="منزل أرضي">منزل أرضي</SelectItem>
                    <SelectItem value="فيلا">فيلا</SelectItem>
                    <SelectItem value="استوديو">استوديو</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">مدة الإيجار</label>
                <Select value={form.rental_period} onValueChange={(v) => setForm({ ...form, rental_period: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="يومي">يومي</SelectItem>
                    <SelectItem value="أسبوعي">أسبوعي</SelectItem>
                    <SelectItem value="شهري">شهري</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">رقم الهاتف</label>
                <Input value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">الوصف</label>
                <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
              </div>
              <SpecificationInputs value={specs} onChange={setSpecs} />
              <PropertyMap editable value={mapLocation} location={locationUrl.trim() || form.location} onChange={setMapLocation} />
              <ImageUpload files={images} onChange={setImages} maxFiles={10} />
              <p className="text-xs text-muted-foreground -mt-2">
                الحد الأدنى: 5 صور أو فيديو واحد على الأقل
              </p>
              {paymentIsVisible(pay) && <div className="rounded-lg border-2 border-primary/30 bg-primary/5 p-4 space-y-3">
                <div className="flex items-center gap-2 text-primary font-semibold">
                  <Landmark className="h-5 w-5" />
                  <span>{pay?.payment_methods} — {pay?.bank_name || "بنك الخرطوم (بنكك)"}</span>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">رقم الحساب:</span>
                    <span className="font-mono font-bold" dir="ltr">{pay?.account_number || "2816133"}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">باسم:</span>
                    <span className="font-medium">{pay?.account_name || "محمد المجتبى عبدالإله محمد عبدالرحمن"}</span>
                  </div>
                  {Number(pay?.listing_price) > 0 && (
                    <div className="flex justify-between gap-2">
                      <span className="text-muted-foreground">رسوم النشر:</span>
                      <span className="font-bold">
                        {Number(pay.listing_price).toLocaleString()} {pay.currency === "USD" ? "دولار" : "ج.س"}
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {pay?.instructions || "بعد التحويل، الرجاء إرفاق صورة إشعار الدفع أدناه لتأكيد الطلب."}
                </p>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">
                    صورة إشعار الدفع {receiptIsRequired(pay) ? "*" : "(اختياري)"}
                  </label>

                  {receipt ? (
                    <div className="rounded-lg border p-3 bg-background space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Receipt className="h-4 w-4 text-primary shrink-0" />
                          <span className="text-sm truncate">{receipt.name}</span>
                        </div>
                        <button type="button" onClick={() => setReceipt(null)} className="p-1 rounded hover:bg-destructive/10">
                          <X className="h-4 w-4 text-destructive" />
                        </button>
                      </div>
                      {receiptPreview && (
                        <img src={receiptPreview} alt="إشعار الدفع" className="w-full rounded-md max-h-64 object-contain bg-black/5" />
                      )}
                    </div>
                  ) : (
                    <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed border-primary/40 p-4 cursor-pointer hover:border-primary transition-colors text-sm text-muted-foreground bg-background">
                      <Receipt className="h-5 w-5" />
                      <span>اضغط لرفع صورة الإشعار</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => setReceipt(e.target.files?.[0] || null)}
                      />
                    </label>
                  )}
                </div>
              </div>}
              <div className="space-y-2">
                <label className="block text-sm font-medium">فيديو للعقار (اختياري - حتى 50 ميجا)</label>
                {video ? (
                  <div className="rounded-lg border p-3 bg-muted/40 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Video className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-sm truncate">{video.name}</span>
                      </div>
                      <button type="button" onClick={() => setVideo(null)} className="p-1 rounded hover:bg-destructive/10">
                        <X className="h-4 w-4 text-destructive" />
                      </button>
                    </div>
                    {videoPreview && (
                      <video
                        src={videoPreview}
                        controls
                        playsInline
                        className="w-full rounded-md aspect-video bg-black"
                      />
                    )}
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 rounded-lg border-2 border-dashed p-4 cursor-pointer hover:border-primary transition-colors text-sm text-muted-foreground">
                    <Video className="h-5 w-5" />
                    <span>اضغط لرفع فيديو</span>
                    <input
                      type="file"
                      accept="video/*"
                      className="hidden"
                      onChange={(e) => setVideo(e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <><Loader2 className="h-4 w-4 animate-spin ml-2" />جاري الإضافة...</> : "إضافة العقار"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
