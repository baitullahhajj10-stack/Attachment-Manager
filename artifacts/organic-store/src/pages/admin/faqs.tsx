import { useState } from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { useAdminMe, useListFaqs, useCreateFaq, useUpdateFaq, useDeleteFaq } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

interface FaqForm { question: string; answer: string; order: number; active: boolean; }
const defaultForm: FaqForm = { question: "", answer: "", order: 0, active: true };

export default function AdminFAQs() {
  const [, setLocation] = useLocation();
  const { data: admin, isLoading: authLoading } = useAdminMe({ query: { retry: false } });
  const { data: faqs, isLoading } = useListFaqs({});
  const createMutation = useCreateFaq();
  const updateMutation = useUpdateFaq();
  const deleteMutation = useDeleteFaq();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);
  const [form, setForm] = useState<FaqForm>(defaultForm);

  if (!authLoading && !admin) { setLocation("/admin/login"); return null; }

  const handleOpen = (f?: any) => {
    if (f) { setEditing(f.id); setForm({ question: f.question, answer: f.answer, order: f.order, active: f.active }); }
    else { setEditing(null); setForm({ ...defaultForm, order: (faqs?.length || 0) + 1 }); }
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editing) await updateMutation.mutateAsync({ id: editing, data: form });
      else await createMutation.mutateAsync({ data: form });
      qc.invalidateQueries({ queryKey: ["/faqs"] });
      toast({ title: editing ? "FAQ updated" : "FAQ added" });
      setOpen(false);
    } catch { toast({ title: "Error saving FAQ", variant: "destructive" }); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this FAQ?")) return;
    await deleteMutation.mutateAsync({ id });
    qc.invalidateQueries({ queryKey: ["/faqs"] });
    toast({ title: "FAQ deleted" });
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">FAQs</h1>
          <Button onClick={() => handleOpen()} className="gap-2"><Plus className="w-4 h-4" />Add FAQ</Button>
        </div>
        <div className="space-y-3">
          {isLoading ? <p>Loading...</p> : faqs?.map(f => (
            <Card key={f.id}>
              <CardContent className="p-4 flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-medium text-sm bangla">{f.question}</p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${f.active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{f.active ? "Active" : "Inactive"}</span>
                  </div>
                  <p className="text-sm text-muted-foreground bangla line-clamp-2">{f.answer}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => handleOpen(f)}><Edit className="w-4 h-4" /></Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(f.id)}><Trash2 className="w-4 h-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing ? "Edit FAQ" : "Add FAQ"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Question</Label><Input value={form.question} onChange={e => setForm({...form, question: e.target.value})} /></div>
            <div><Label>Answer</Label><Textarea value={form.answer} onChange={e => setForm({...form, answer: e.target.value})} rows={4} /></div>
            <div><Label>Order (display order)</Label><Input type="number" value={form.order} onChange={e => setForm({...form, order: Number(e.target.value)})} /></div>
            <div className="flex items-center gap-2"><Switch checked={form.active} onCheckedChange={v => setForm({...form, active: v})} /><Label>Active</Label></div>
            <Button onClick={handleSave} className="w-full" disabled={createMutation.isPending || updateMutation.isPending}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
