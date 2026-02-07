import { LayoutAdmin } from "@/components/LayoutAdmin";
import { useKategori, useCreateKategori, useDeleteKategori } from "@/hooks/use-inventory";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, Search } from "lucide-react";
import { useState } from "react";
import { Label } from "@/components/ui/label";

export default function AdminKategori() {
  const { data: kategoriList, isLoading } = useKategori();
  const createMutation = useCreateKategori();
  const deleteMutation = useDeleteKategori();
  
  const [open, setOpen] = useState(false);
  const [nama, setNama] = useState("");
  const [keterangan, setKeterangan] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ nama_kategori: nama, keterangan }, {
      onSuccess: () => {
        setOpen(false);
        setNama("");
        setKeterangan("");
      }
    });
  };

  return (
    <LayoutAdmin>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-bold font-display text-gray-900">Kategori</h2>
            <p className="text-muted-foreground">Kelola kategori obat.</p>
          </div>
          <Button onClick={() => setOpen(true)} className="shadow-lg shadow-primary/25">
            <Plus className="w-4 h-4 mr-2" /> Tambah Kategori
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Kategori</TableHead>
                <TableHead>Keterangan</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={3} className="text-center h-24">Loading...</TableCell></TableRow>
              ) : kategoriList?.map((item) => (
                <TableRow key={item.id_kategori}>
                  <TableCell className="font-medium">{item.nama_kategori}</TableCell>
                  <TableCell className="text-muted-foreground">{item.keterangan || '-'}</TableCell>
                  <TableCell className="text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => deleteMutation.mutate(item.id_kategori)}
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
            <DialogTitle>Tambah Kategori</DialogTitle>
            <DialogDescription>Masukkan detail kategori baru.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Nama Kategori</Label>
              <Input value={nama} onChange={(e) => setNama(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Keterangan</Label>
              <Input value={keterangan} onChange={(e) => setKeterangan(e.target.value)} />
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
