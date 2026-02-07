import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { 
  Obat, Kategori, Supplier, StokMasuk, 
  User, Transaksi, DetailTransaksi 
} from "@shared/schema";

// ============================================
// OBAT (MEDICINE) HOOKS
// ============================================

export function useObat() {
  return useQuery({
    queryKey: [api.obat.list.path],
    queryFn: async () => {
      const res = await fetch(api.obat.list.path);
      if (!res.ok) throw new Error("Failed to fetch medicines");
      return await res.json() as Obat[];
    },
  });
}

export function useCreateObat() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      // Ensure numeric fields are numbers
      const payload = {
        ...data,
        harga_beli: Number(data.harga_beli),
        harga_jual: Number(data.harga_jual),
        stok: Number(data.stok),
        id_kategori: data.id_kategori ? Number(data.id_kategori) : undefined,
        id_supplier: data.id_supplier ? Number(data.id_supplier) : undefined,
      };
      
      const res = await fetch(api.obat.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Gagal menambah obat");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.obat.list.path] });
      toast({ title: "Berhasil", description: "Data obat berhasil ditambahkan" });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Gagal", description: err.message });
    }
  });
}

export function useUpdateObat() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...data }: any) => {
       const payload = {
        ...data,
        harga_beli: data.harga_beli ? Number(data.harga_beli) : undefined,
        harga_jual: data.harga_jual ? Number(data.harga_jual) : undefined,
        stok: data.stok ? Number(data.stok) : undefined,
        id_kategori: data.id_kategori ? Number(data.id_kategori) : undefined,
        id_supplier: data.id_supplier ? Number(data.id_supplier) : undefined,
      };

      const url = buildUrl(api.obat.update.path, { id });
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Gagal update obat");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.obat.list.path] });
      toast({ title: "Berhasil", description: "Data obat berhasil diperbarui" });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Gagal", description: err.message });
    }
  });
}

export function useDeleteObat() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.obat.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal hapus obat");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.obat.list.path] });
      toast({ title: "Berhasil", description: "Obat berhasil dihapus" });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Gagal", description: err.message });
    }
  });
}

// ============================================
// KATEGORI HOOKS
// ============================================

export function useKategori() {
  return useQuery({
    queryKey: [api.kategori.list.path],
    queryFn: async () => {
      const res = await fetch(api.kategori.list.path);
      if (!res.ok) throw new Error("Failed to fetch categories");
      return await res.json() as Kategori[];
    },
  });
}

export function useCreateKategori() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.kategori.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Gagal buat kategori");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.kategori.list.path] });
      toast({ title: "Berhasil", description: "Kategori berhasil ditambahkan" });
    },
  });
}

export function useDeleteKategori() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.kategori.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal hapus kategori");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.kategori.list.path] });
      toast({ title: "Berhasil", description: "Kategori berhasil dihapus" });
    }
  });
}

// ============================================
// SUPPLIER HOOKS
// ============================================

export function useSupplier() {
  return useQuery({
    queryKey: [api.supplier.list.path],
    queryFn: async () => {
      const res = await fetch(api.supplier.list.path);
      if (!res.ok) throw new Error("Failed to fetch suppliers");
      return await res.json() as Supplier[];
    },
  });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.supplier.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Gagal tambah supplier");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.supplier.list.path] });
      toast({ title: "Berhasil", description: "Supplier berhasil ditambahkan" });
    },
  });
}

export function useDeleteSupplier() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.supplier.delete.path, { id });
      const res = await fetch(url, { method: "DELETE" });
      if (!res.ok) throw new Error("Gagal hapus supplier");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.supplier.list.path] });
      toast({ title: "Berhasil", description: "Supplier berhasil dihapus" });
    }
  });
}

// ============================================
// STOK MASUK HOOKS
// ============================================

export function useCreateStokMasuk() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        ...data,
        id_obat: Number(data.id_obat),
        id_supplier: data.id_supplier ? Number(data.id_supplier) : undefined,
        jumlah: Number(data.jumlah),
      };

      const res = await fetch(api.stokMasuk.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Gagal tambah stok");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.obat.list.path] });
      toast({ title: "Berhasil", description: "Stok berhasil ditambahkan" });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Gagal", description: err.message });
    }
  });
}

// ============================================
// TRANSAKSI HOOKS
// ============================================

export function useTransaksi() {
  return useQuery({
    queryKey: [api.transaksi.list.path],
    queryFn: async () => {
      const res = await fetch(api.transaksi.list.path);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return await res.json() as Transaksi[];
    },
  });
}

export function useCreateTransaksi() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.transaksi.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Transaksi gagal");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.transaksi.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.obat.list.path] }); // Stocks changed
      toast({ title: "Transaksi Berhasil", description: "Pembayaran telah diproses" });
    },
    onError: (err) => {
      toast({ variant: "destructive", title: "Gagal", description: err.message });
    }
  });
}

// ============================================
// STATS HOOKS
// ============================================

export function useStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async () => {
      const res = await fetch(api.stats.get.path);
      if (!res.ok) throw new Error("Failed to fetch stats");
      return await res.json() as {
        total_obat: number;
        total_transaksi: number;
        total_supplier: number;
      };
    },
  });
}
