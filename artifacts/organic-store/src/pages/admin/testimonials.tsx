import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useAdminMe, useListTestimonials, useCreateTestimonial, useUpdateTestimonial, useDeleteTestimonial } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2, Star } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { ImageUpload } from "@/components/admin/ImageUpload";

interface TestimonialForm {
  name: string;
  location: string;
  rating: number;
  review: string;
  image: string;
  active: boolean;
}

const defaultForm: TestimonialForm = { name: "", location: "", rating: 5, review: "", image: "", active: true };

export default function AdminTestimonials() {
  const [, setLocation] = useLocation();
  const { data: admin, isLoading: authLoading } = useAdminMe({ query: { retry: false } });
  const { data: testimonials, isLoading } = useListTestimonials({});
  const createMutation = useCreateTestimonial();
  const updateMutation = useUpdateTestimonial();
  const deleteMutation = useDeleteTestimonial();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<TestimonialForm>(defaultForm);

  if (!authLoading && !admin) { setLocation("/admin/login"); return null; }

  const handleOpen = (t?: any) => {
    if (t) {
      setEditing(t.id);
      setForm({ name: t.name, location: t.location || "", rating: t.rating, review: t.review, image: t.image || "", active: t.active });
    } else {
      setEditing(null);
      setForm(defaultForm);
    }
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      const data = { ...form, location: form.location || null, image: form.image || null };
      if (editing) {
        await updateMutation.mutateAsync({ id: editing, data });
      } else {
        await createMutation.mutateAsync({ data });
      }
      qc.invalidateQueries({ queryKey: ["/testimonials"] });
      toast({ title: editing ? "Testimonial updated" : "Testimonial added" });
      setOpen(false);
    } catch {
      toast({ title: "Error saving testimonial", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this testimonial?")) return;
    await deleteMutation.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: ["/testimonials"] });
    toast({ title: "Testimonial deleted" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Testimonials</h1>
          <Button onClick={() => handleOpen()} className="gap-2"><Plus className="w-4 h-4" />Add Testimonial</Button>
        </div>
        <div className="grid gap-4">
          {isLoading ? (
            <p className="text-muted-foreground text-sm">Loading...</p>
          ) : testimonials?.map(t => (
            <Card key={t.id}>
              <CardContent className="p-4 flex items-start gap-4">
                {t.image && (
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-12 h-12 rounded-full object-cover border border-border flex-shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium">{t.name}</p>
                    {t.location && <span className="text-muted-foreground text-sm">— {t.location}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${t.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{t.active ? "Active" : "Inactive"}</span>
                  </div>
                  <div className="flex gap-0.5 mb-2">{[...Array(5)].map((_, i) => <Star key={i} className={`w-3 h-3 ${i < t.rating ? "fill-accent text-accent" : "text-muted"}`} />)}</div>
                  <p className="text-sm text-muted-foreground line-clamp-2 bangla">{t.review}</p>
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <Button size="sm" variant="outline" onClick={() => handleOpen(t)}><Edit className="w-4 h-4" /></Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(t.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? "Edit Testimonial" : "Add Testimonial"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Name</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} /></div>
            <div><Label>Location</Label><Input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="e.g. Dhaka" /></div>
            <div><Label>Rating (1–5)</Label><Input type="number" min={1} max={5} value={form.rating} onChange={e => setForm({...form, rating: Number(e.target.value)})} /></div>
            <div><Label>Review</Label><Textarea value={form.review} onChange={e => setForm({...form, review: e.target.value})} rows={4} /></div>
            <ImageUpload
              label="Profile Photo"
              value={form.image}
              onChange={(url) => setForm({...form, image: url})}
              aspectRatio="square"
              hint="JPEG, PNG, WebP · Max 5 MB · Will be shown as a circle"
            />
            <div className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={v => setForm({...form, active: v})} /><Label>Active</Label></div>
            <Button onClick={handleSave} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
