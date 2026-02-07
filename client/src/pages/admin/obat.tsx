import { LayoutAdmin } from "@/components/LayoutAdmin";
import { useObat, useCreateObat, useDeleteObat, useKategori, useSupplier, useUpdateObat } from "@/hooks/use-inventory";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Pencil, Search, FileDown } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertObatSchema } from "@shared/schema";
import { format } from "date-fns";

export default function AdminObat() {
  const { data: obatList, isLoading } = useObat();
  const { data: kategoriList } = useKategori();
  const { data: supplierList } = useSupplier();
  
  const createMutation = useCreateObat();
  const updateMutation = useUpdateObat();
  const deleteMutation = useDeleteObat();

  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const form = useForm({
    resolver: zodResolver(insertObatSchema),
    defaultValues: {
      barcode: "",
      nama_obat: "",
      harga_beli: 0,
      harga_jual: 0,
      stok: 0,
      tanggal_expired: new Date().toISOString().split('T')[0],
      id_kategori: undefined,
      id_supplier: undefined,
    }
  });

  const filteredObat = obatList?.filter(item => 
    item.nama_obat.toLowerCase().includes(search.toLowerCase()) || 
    item.barcode.includes(search)
  );

  const onSubmit = (data: any) => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...data }, {
        onSuccess: () => { setOpen(false); setEditingId(null); form.reset(); }
      });
    } else {
      createMutation.mutate(data, {
        onSuccess: () => { setOpen(false); form.reset(); }
      });
    }
  };

  const startEdit = (item: any) => {
    setEditingId(item.id_obat);
    form.reset({
      ...item,
      // Fix date format for input type="date"
      tanggal_expired: new Date(item.tanggal_expired).toISOString().split('T')[0],
      // Ensure numeric IDs are strings for Select component if needed or handle properly
      id_kategori: item.id_kategori,
      id_supplier: item.id_supplier,
    });
    setOpen(true);
  };

  const openCreate = () => {
    setEditingId(null);
    form.reset({
      barcode: "",
      nama_obat: "",
      harga_beli: 0,
      harga_jual: 0,
      stok: 0,
      tanggal_expired: new Date().toISOString().split('T')[0],
    });
    setOpen(true);
  };

  return (
    <LayoutAdmin>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight font-display text-gray-900">Data Obat</h2>
            <p className="text-muted-foreground">Kelola daftar obat, harga, dan stok.</p>
          </div>
          <Button onClick={openCreate} className="shadow-lg shadow-primary/25">
            <Plus className="w-4 h-4 mr-2" /> Tambah Obat
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-4 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Cari nama obat atau barcode..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 max-w-sm rounded-lg"
            />
          </div>

          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead>Barcode</TableHead>
                  <TableHead>Nama Obat</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Stok</TableHead>
                  <TableHead className="text-right">Harga Beli</TableHead>
                  <TableHead className="text-right">Harga Jual</TableHead>
                  <TableHead>Expired</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={8} className="text-center h-24">Loading...</TableCell></TableRow>
                ) : filteredObat?.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center h-24 text-muted-foreground">Tidak ada data obat.</TableCell></TableRow>
                ) : (
                  filteredObat?.map((item) => (
                    <TableRow key={item.id_obat} className="hover:bg-gray-50/50">
                      <TableCell className="font-mono text-xs">{item.barcode}</TableCell>
                      <TableCell className="font-medium">{item.nama_obat}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                           {kategoriList?.find(k => k.id_kategori === item.id_kategori)?.nama_kategori || '-'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`font-bold ${item.stok < 10 ? 'text-red-600' : 'text-green-600'}`}>
                          {item.stok}
                        </span>
                      </TableCell>
                      <TableCell className="text-right font-mono">Rp {item.harga_beli.toLocaleString()}</TableCell>
                      <TableCell className="text-right font-mono font-semibold text-primary">Rp {item.harga_jual.toLocaleString()}</TableCell>
                      <TableCell>{format(new Date(item.tanggal_expired), 'dd/MM/yyyy')}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => startEdit(item)}>
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => deleteMutation.mutate(item.id_obat)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl overflow-y-auto max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Obat' : 'Tambah Obat Baru'}</DialogTitle>
            <DialogDescription>Isi detail informasi obat di bawah ini.</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="barcode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Barcode / Kode</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="nama_obat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nama Obat</FormLabel>
                      <FormControl><Input {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="id_kategori"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Kategori</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(parseInt(val))} 
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Kategori" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {kategoriList?.map(k => (
                            <SelectItem key={k.id_kategori} value={k.id_kategori.toString()}>
                              {k.nama_kategori}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="id_supplier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Supplier</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(parseInt(val))} 
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih Supplier" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {supplierList?.map(s => (
                            <SelectItem key={s.id_supplier} value={s.id_supplier.toString()}>
                              {s.nama_supplier}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="harga_beli"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Harga Beli</FormLabel>
                      <FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.valueAsNumber)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="harga_jual"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Harga Jual</FormLabel>
                      <FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.valueAsNumber)} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="stok"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Stok Awal</FormLabel>
                      <FormControl><Input type="number" {...field} onChange={e => field.onChange(e.target.valueAsNumber)} disabled={!!editingId} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="tanggal_expired"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tanggal Kedaluwarsa</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Batal</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                  {editingId ? 'Simpan Perubahan' : 'Tambah Obat'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </LayoutAdmin>
  );
}
