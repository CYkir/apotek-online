import { LayoutAdmin } from "@/components/LayoutAdmin";
import { useSupplier, useCreateSupplier, useDeleteSupplier } from "@/hooks/use-inventory";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Label } from "@/components/ui/label";

export default function AdminSupplier() {
  const { data: supplierList, isLoading } = useSupplier();
  const createMutation = useCreateSupplier();
  const deleteMutation = useDeleteSupplier();
  
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    nama_supplier: "",
    alamat: "",
    no_telp: "",
    email: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData, {
      onSuccess: () => {
        setOpen(false);
        setFormData({ nama_supplier: "", alamat: "", no_telp: "", email: "" });
      }
    });
  };

  return (
    <LayoutAdmin>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold font-display text-gray-900">Supplier</h2>
            <p className="text-muted-foreground">Kelola data pemasok obat.</p>
          </div>
          <Button onClick={() => setOpen(true)} className="shadow-lg shadow-primary/25">
            <Plus className="w-4 h-4 mr-2" /> Tambah Supplier
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Supplier</TableHead>
                <TableHead>No. Telp</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Alamat</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24">Loading...</TableCell></TableRow>
              ) : supplierList?.map((item) => (
                <TableRow key={item.id_supplier}>
                  <TableCell className="font-medium">{item.nama_supplier}</TableCell>
                  <TableCell>{item.no_telp}</TableCell>
                  <TableCell>{item.email}</TableCell>
                  <TableCell className="truncate max-w-xs">{item.alamat}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => deleteMutation.mutate(item.id_supplier)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Tambah Supplier</DialogTitle>
            <DialogDescription>Masukkan data supplier baru.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Nama Supplier</Label>
                <Input value={formData.nama_supplier} onChange={(e) => setFormData({...formData, nama_supplier: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>No. Telepon</Label>
                <Input value={formData.no_telp} onChange={(e) => setFormData({...formData, no_telp: e.target.value})} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <Label>Alamat</Label>
              <Input value={formData.alamat} onChange={(e) => setFormData({...formData, alamat: e.target.value})} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
              <Button type="submit" disabled={createMutation.isPending}>Simpan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </LayoutAdmin>
  );
}
