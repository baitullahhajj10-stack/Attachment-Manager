import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useAdminMe, useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Save, Store, Phone, Share2, Megaphone, Truck, Image as ImageIcon } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { ImageUpload } from "@/components/admin/ImageUpload";

export default function AdminSettings() {
  const [, setLocation] = useLocation();
  const { data: admin, isLoading: authLoading } = useAdminMe({ query: { retry: false } });
  const { data: settings, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [form, setForm] = useState({
    brandName: "", phone: "", whatsapp: "", email: "", address: "",
    logoUrl: "",
    heroBannerUrl: "",
    facebookUrl: "", instagramUrl: "", youtubeUrl: "",
    announcementText: "", announcementActive: false,
    deliveryChargeDhaka: 60, deliveryChargeOutside: 120, freeDeliveryAbove: 1000,
  });

  useEffect(() => {
    if (settings) {
      setForm({
        brandName: settings.brandName || "",
        phone: settings.phone || "",
        whatsapp: settings.whatsapp || "",
        email: settings.email || "",
        address: settings.address || "",
        logoUrl: settings.logoUrl || "",
        heroBannerUrl: settings.heroBannerUrl || "",
        facebookUrl: settings.facebookUrl || "",
        instagramUrl: settings.instagramUrl || "",
        youtubeUrl: settings.youtubeUrl || "",
        announcementText: settings.announcementText || "",
        announcementActive: settings.announcementActive || false,
        deliveryChargeDhaka: settings.deliveryChargeDhaka || 60,
        deliveryChargeOutside: settings.deliveryChargeOutside || 120,
        freeDeliveryAbove: settings.freeDeliveryAbove || 1000,
      });
    }
  }, [settings]);

  if (!authLoading && !admin) { setLocation("/admin/login"); return null; }

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync({
        data: {
          ...form,
          logoUrl: form.logoUrl || null,
          heroBannerUrl: form.heroBannerUrl || null,
          facebookUrl: form.facebookUrl || null,
          instagramUrl: form.instagramUrl || null,
          youtubeUrl: form.youtubeUrl || null,
          announcementText: form.announcementText || null,
          freeDeliveryAbove: form.freeDeliveryAbove || null,
        }
      });
      qc.invalidateQueries({ queryKey: ["/settings"] });
      toast({ title: "Settings saved successfully!" });
    } catch {
      toast({ title: "Error saving settings", variant: "destructive" });
    }
  };

  if (isLoading) return <AdminLayout><p>Loading...</p></AdminLayout>;

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-2xl">
        <h1 className="text-2xl font-bold">Site Settings</h1>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><ImageIcon className="w-5 h-5 text-primary" />Branding Images</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <ImageUpload
              label="Site Logo"
              value={form.logoUrl}
              onChange={(url) => setForm({...form, logoUrl: url})}
              aspectRatio="square"
              hint="Recommended: square PNG or SVG · Max 5 MB"
            />
            <ImageUpload
              label="Hero Banner (Homepage Background)"
              value={form.heroBannerUrl}
              onChange={(url) => setForm({...form, heroBannerUrl: url})}
              aspectRatio="banner"
              hint="Recommended: 1920×600 px wide image · Max 5 MB"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Store className="w-5 h-5 text-primary" />Brand Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Brand Name (Bangla)</Label><Input value={form.brandName} onChange={e => setForm({...form, brandName: e.target.value})} className="bangla" /></div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
            <div><Label>Address</Label><Input value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Phone className="w-5 h-5 text-primary" />Contact</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Phone</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
            <div><Label>WhatsApp Number (with country code, no +)</Label><Input value={form.whatsapp} onChange={e => setForm({...form, whatsapp: e.target.value})} placeholder="8801700000000" /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Share2 className="w-5 h-5 text-primary" />Social Links</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Facebook URL</Label><Input value={form.facebookUrl} onChange={e => setForm({...form, facebookUrl: e.target.value})} placeholder="https://facebook.com/..." /></div>
            <div><Label>Instagram URL</Label><Input value={form.instagramUrl} onChange={e => setForm({...form, instagramUrl: e.target.value})} placeholder="https://instagram.com/..." /></div>
            <div><Label>YouTube URL</Label><Input value={form.youtubeUrl} onChange={e => setForm({...form, youtubeUrl: e.target.value})} placeholder="https://youtube.com/..." /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Megaphone className="w-5 h-5 text-primary" />Announcement Bar</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch checked={form.announcementActive} onCheckedChange={v => setForm({...form, announcementActive: v})} />
              <Label>Show Announcement Bar</Label>
            </div>
            <div><Label>Announcement Text (Bangla)</Label><Input value={form.announcementText} onChange={e => setForm({...form, announcementText: e.target.value})} className="bangla" /></div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Truck className="w-5 h-5 text-primary" />Delivery Charges (BDT)</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div><Label>Dhaka Delivery Charge</Label><Input type="number" value={form.deliveryChargeDhaka} onChange={e => setForm({...form, deliveryChargeDhaka: Number(e.target.value)})} /></div>
            <div><Label>Outside Dhaka Delivery Charge</Label><Input type="number" value={form.deliveryChargeOutside} onChange={e => setForm({...form, deliveryChargeOutside: Number(e.target.value)})} /></div>
            <div><Label>Free Delivery Above (BDT)</Label><Input type="number" value={form.freeDeliveryAbove || ""} onChange={e => setForm({...form, freeDeliveryAbove: Number(e.target.value)})} placeholder="Leave empty to disable" /></div>
          </CardContent>
        </Card>

        <Button onClick={handleSave} className="w-full gap-2 h-12" disabled={updateMutation.isPending}>
          <Save className="w-5 h-5" />
          {updateMutation.isPending ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </AdminLayout>
  );
}
