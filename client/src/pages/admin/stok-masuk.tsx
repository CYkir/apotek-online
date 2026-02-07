import { LayoutAdmin } from "@/components/LayoutAdmin";
import { useObat, useSupplier, useCreateStokMasuk } from "@/hooks/use-inventory";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertStokMasukSchema } from "@shared/schema";
import { PackagePlus } from "lucide-react";

export default function AdminStokMasuk() {
  const { data: obatList } = useObat();
  const { data: supplierList } = useSupplier();
  const createMutation = useCreateStokMasuk();

  const form = useForm({
    resolver: zodResolver(insertStokMasukSchema),
    defaultValues: {
      id_obat: undefined,
      id_supplier: undefined,
      jumlah: 1,
    }
  });

  const onSubmit = (data: any) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        form.reset();
      }
    });
  };

  return (
    <LayoutAdmin>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-3xl font-bold font-display text-gray-900">Input Stok Masuk</h2>
          <p className="text-muted-foreground">Tambah stok obat dari supplier.</p>
        </div>

        <Card className="border-t-4 border-t-primary shadow-lg">
          <CardHeader>
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-4">
              <PackagePlus className="w-6 h-6 text-primary" />
            </div>
            <CardTitle>Form Penerimaan Stok</CardTitle>
            <CardDescription>Stok obat akan otomatis bertambah setelah disimpan.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="id_obat"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pilih Obat</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(parseInt(val))}
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger className="h-12">
                            <SelectValue placeholder="Cari obat..." />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {obatList?.map(o => (
                            <SelectItem key={o.id_obat} value={o.id_obat.toString()}>
                              {o.barcode} - {o.nama_obat} (Stok: {o.stok})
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
                      <FormLabel>Pilih Supplier</FormLabel>
                      <Select 
                        onValueChange={(val) => field.onChange(parseInt(val))}
                        value={field.value?.toString()}
                      >
                        <FormControl>
                          <SelectTrigger className="h-12">
                            <SelectValue placeholder="Pilih supplier..." />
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

                <FormField
                  control={form.control}
                  name="jumlah"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Jumlah Masuk</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          className="h-12 text-lg" 
                          min={1}
                          {...field}
                          onChange={e => field.onChange(e.target.valueAsNumber)} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full h-12 text-base shadow-lg shadow-primary/25"
                  disabled={createMutation.isPending}
                >
                  {createMutation.isPending ? "Menyimpan..." : "Simpan Stok Masuk"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </LayoutAdmin>
  );
}
