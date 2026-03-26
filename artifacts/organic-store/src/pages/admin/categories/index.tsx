import { useState } from "react";
import { useListCategories, useCreateCategory, useUpdateCategory, useDeleteCategory } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Edit, Trash2, Plus, Image as ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageUpload } from "@/components/admin/ImageUpload";

export default function AdminCategories() {
  const { data: categories, isLoading, refetch } = useListCategories();
  const { toast } = useToast();

  const [isOpen, setIsOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    banglaName: "",
    slug: "",
    image: "",
    active: true,
  });

  const createMutation = useCreateCategory({ onSuccess: () => { handleSuccess("Category created"); } });
  const updateMutation = useUpdateCategory({ onSuccess: () => { handleSuccess("Category updated"); } });
  const deleteMutation = useDeleteCategory({ onSuccess: () => { handleSuccess("Category deleted"); } });

  const handleSuccess = (msg: string) => {
    toast({ title: msg });
    refetch();
    setIsOpen(false);
  };

  const openNew = () => {
    setFormData({ name: "", banglaName: "", slug: "", image: "", active: true });
    setIsEdit(false);
    setIsOpen(true);
  };

  const openEdit = (cat: any) => {
    setFormData({ name: cat.name, banglaName: cat.banglaName, slug: cat.slug, image: cat.image || "", active: cat.active });
    setEditId(cat.id);
    setIsEdit(true);
    setIsOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit && editId) {
      updateMutation.mutate({ id: editId, data: formData });
    } else {
      createMutation.mutate({ data: formData });
    }
  };

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Categories</h1>
          <p className="text-muted-foreground mt-1">Organize your products into categories.</p>
        </div>
        <Button className="shadow-md" onClick={openNew}>
          <Plus className="w-4 h-4 mr-2" /> Add Category
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-secondary/50">
            <TableRow>
              <TableHead className="w-16">Image</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={6} className="text-center h-24"><Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" /></TableCell></TableRow>
            ) : categories?.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center h-24 text-muted-foreground">No categories found.</TableCell></TableRow>
            ) : (
              categories?.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell>
                    <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center overflow-hidden border border-border">
                      {cat.image ? <img src={cat.image} className="w-full h-full object-cover" alt="" /> : <ImageIcon className="w-4 h-4 text-muted-foreground"/>}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="font-bold">{cat.name}</div>
                    <div className="text-xs text-muted-foreground font-sans">{cat.banglaName}</div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">{cat.slug}</TableCell>
                  <TableCell>{cat.productCount}</TableCell>
                  <TableCell>
                    <Badge variant={cat.active ? "default" : "secondary"}>{cat.active ? "Active" : "Inactive"}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon" onClick={() => openEdit(cat)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10" onClick={() => {if(confirm("Delete category?")) deleteMutation.mutate({ id: cat.id })}}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit Category" : "Add Category"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>English Name *</Label>
              <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Bangla Name *</Label>
              <Input required value={formData.banglaName} onChange={e => setFormData({...formData, banglaName: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>URL Slug * (kebab-case)</Label>
              <Input required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} disabled={isEdit} />
            </div>
            <ImageUpload
              label="Category Image"
              value={formData.image}
              onChange={(url) => setFormData({...formData, image: url})}
              aspectRatio="square"
            />
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox id="cat-active" checked={formData.active} onCheckedChange={(c) => setFormData({...formData, active: !!c})} />
              <Label htmlFor="cat-active">Active</Label>
            </div>
            <Button type="submit" className="w-full mt-4" disabled={createMutation.isPending || updateMutation.isPending}>
              {(createMutation.isPending || updateMutation.isPending) && <Loader2 className="w-4 h-4 mr-2 animate-spin"/>} Save
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
