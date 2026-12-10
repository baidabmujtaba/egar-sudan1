import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { WHATSAPP_GROUP_INVITE_EVENT, WHATSAPP_GROUP_URL } from "@/lib/whatsapp-invite";

export default function WhatsAppGroupInvite() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const showInvite = () => setOpen(true);
    window.addEventListener(WHATSAPP_GROUP_INVITE_EVENT, showInvite);
    return () => window.removeEventListener(WHATSAPP_GROUP_INVITE_EVENT, showInvite);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent dir="rtl" className="max-w-[calc(100%-2rem)] gap-5 rounded-3xl p-6 text-center sm:max-w-md sm:p-8">
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/10 text-success">
          <MessageCircle className="h-8 w-8" aria-hidden="true" />
        </div>
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle className="text-xl leading-relaxed">انضم إلى مجتمع EGARK على واتساب</DialogTitle>
          <DialogDescription className="leading-7">
            يسعدنا انضمامك! تابع أحدث العقارات والعروض وتواصل مع المهتمين مباشرة عبر مجموعتنا.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-2">
          <Button asChild size="lg" className="w-full bg-success text-success-foreground hover:bg-success/90">
            <a href={WHATSAPP_GROUP_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle aria-hidden="true" />
              الانضمام إلى المجموعة
            </a>
          </Button>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>لاحقاً</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
