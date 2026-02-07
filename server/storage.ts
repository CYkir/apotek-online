import { db } from "./db";
import { 
  user, kategori, supplier, obat, stok_masuk, transaksi, detail_transaksi,
  type User, type Kategori, type Supplier, type Obat, type StokMasuk, type Transaksi, type DetailTransaksi,
  type LoginRequest, type CheckoutRequest
} from "@shared/schema";
import { eq, desc, sql, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User & Auth
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: typeof user.$inferInsert): Promise<User>;
  
  // Master Data: Kategori
  getKategoriList(): Promise<Kategori[]>;
  createKategori(data: typeof kategori.$inferInsert): Promise<Kategori>;
  updateKategori(id: number, data: Partial<typeof kategori.$inferInsert>): Promise<Kategori>;
  deleteKategori(id: number): Promise<void>;
  
  // Master Data: Supplier
  getSupplierList(): Promise<Supplier[]>;
  createSupplier(data: typeof supplier.$inferInsert): Promise<Supplier>;
  updateSupplier(id: number, data: Partial<typeof supplier.$inferInsert>): Promise<Supplier>;
  deleteSupplier(id: number): Promise<void>;
  
  // Master Data: Obat
  getObatList(): Promise<Obat[]>;
  getObat(id: number): Promise<Obat | undefined>;
  getObatByBarcode(barcode: string): Promise<Obat | undefined>;
  createObat(data: typeof obat.$inferInsert): Promise<Obat>;
  updateObat(id: number, data: Partial<typeof obat.$inferInsert>): Promise<Obat>;
  deleteObat(id: number): Promise<void>;
  
  // Stok Masuk
  createStokMasuk(data: typeof stok_masuk.$inferInsert): Promise<StokMasuk>;
  
  // Transaksi
  getTransaksiList(): Promise<Transaksi[]>;
  getTransaksi(id: number): Promise<Transaksi | undefined>;
  getDetailTransaksi(id_transaksi: number): Promise<DetailTransaksi[]>;
  createTransaksi(userId: number, data: CheckoutRequest): Promise<Transaksi>;
  
  // Stats
  getStats(): Promise<{ total_obat: number; total_transaksi: number; total_supplier: number }>;
}

export class DatabaseStorage implements IStorage {
  // User
  async getUser(id: number): Promise<User | undefined> {
    const [found] = await db.select().from(user).where(eq(user.id_user, id));
    return found;
  }
  
  async getUserByUsername(username: string): Promise<User | undefined> {
    const [found] = await db.select().from(user).where(eq(user.username, username));
    return found;
  }
  
  async createUser(data: typeof user.$inferInsert): Promise<User> {
    const [newUser] = await db.insert(user).values(data).returning();
    return newUser;
  }
  
  // Kategori
  async getKategoriList(): Promise<Kategori[]> {
    return await db.select().from(kategori);
  }
  
  async createKategori(data: typeof kategori.$inferInsert): Promise<Kategori> {
    const [newCat] = await db.insert(kategori).values(data).returning();
    return newCat;
  }
  
  async updateKategori(id: number, data: Partial<typeof kategori.$inferInsert>): Promise<Kategori> {
    const [updated] = await db.update(kategori).set(data).where(eq(kategori.id_kategori, id)).returning();
    return updated;
  }
  
  async deleteKategori(id: number): Promise<void> {
    await db.delete(kategori).where(eq(kategori.id_kategori, id));
  }
  
  // Supplier
  async getSupplierList(): Promise<Supplier[]> {
    return await db.select().from(supplier);
  }
  
  async createSupplier(data: typeof supplier.$inferInsert): Promise<Supplier> {
    const [newSup] = await db.insert(supplier).values(data).returning();
    return newSup;
  }
  
  async updateSupplier(id: number, data: Partial<typeof supplier.$inferInsert>): Promise<Supplier> {
    const [updated] = await db.update(supplier).set(data).where(eq(supplier.id_supplier, id)).returning();
    return updated;
  }
  
  async deleteSupplier(id: number): Promise<void> {
    await db.delete(supplier).where(eq(supplier.id_supplier, id));
  }
  
  // Obat
  async getObatList(): Promise<Obat[]> {
    return await db.select().from(obat);
  }
  
  async getObat(id: number): Promise<Obat | undefined> {
    const [found] = await db.select().from(obat).where(eq(obat.id_obat, id));
    return found;
  }

  async getObatByBarcode(barcode: string): Promise<Obat | undefined> {
    const [found] = await db.select().from(obat).where(eq(obat.barcode, barcode));
    return found;
  }
  
  async createObat(data: typeof obat.$inferInsert): Promise<Obat> {
    const [newObat] = await db.insert(obat).values(data).returning();
    return newObat;
  }
  
  async updateObat(id: number, data: Partial<typeof obat.$inferInsert>): Promise<Obat> {
    const [updated] = await db.update(obat).set(data).where(eq(obat.id_obat, id)).returning();
    return updated;
  }
  
  async deleteObat(id: number): Promise<void> {
    await db.delete(obat).where(eq(obat.id_obat, id));
  }
  
  // Stok Masuk
  async createStokMasuk(data: typeof stok_masuk.$inferInsert): Promise<StokMasuk> {
    // Transaction: Insert stok_masuk AND update obat.stok
    return await db.transaction(async (tx) => {
      const [entry] = await tx.insert(stok_masuk).values(data).returning();
      
      // Update stock
      await tx.update(obat)
        .set({ stok: sql`${obat.stok} + ${data.jumlah}` })
        .where(eq(obat.id_obat, data.id_obat));
        
      return entry;
    });
  }
  
  // Transaksi
  async getTransaksiList(): Promise<Transaksi[]> {
    return await db.select().from(transaksi).orderBy(desc(transaksi.tanggal_transaksi));
  }
  
  async getTransaksi(id: number): Promise<Transaksi | undefined> {
    const [found] = await db.select().from(transaksi).where(eq(transaksi.id_transaksi, id));
    return found;
  }
  
  async getDetailTransaksi(id_transaksi: number): Promise<DetailTransaksi[]> {
    return await db.select().from(detail_transaksi).where(eq(detail_transaksi.id_transaksi, id_transaksi));
  }
  
  async createTransaksi(userId: number, data: CheckoutRequest): Promise<Transaksi> {
    return await db.transaction(async (tx) => {
      // 1. Calculate total and validate stock
      let total = 0;
      
      for (const item of data.items) {
        const [med] = await tx.select().from(obat).where(eq(obat.id_obat, item.id_obat));
        if (!med) throw new Error(`Obat ID ${item.id_obat} not found`);
        if (med.stok < item.jumlah) throw new Error(`Stock insufficient for ${med.nama_obat}`);
        
        total += med.harga_jual * item.jumlah;
      }
      
      // 2. Create Transaksi
      const [newTx] = await tx.insert(transaksi).values({
        id_user: userId,
        total_harga: total,
        metode_pembayaran: data.metode_pembayaran,
        tanggal_transaksi: new Date()
      }).returning();
      
      // 3. Create Details and Reduce Stock
      for (const item of data.items) {
        const [med] = await tx.select().from(obat).where(eq(obat.id_obat, item.id_obat));
        
        await tx.insert(detail_transaksi).values({
          id_transaksi: newTx.id_transaksi,
          id_obat: item.id_obat,
          jumlah: item.jumlah,
          harga_satuan: med.harga_jual,
          subtotal: med.harga_jual * item.jumlah
        });
        
        await tx.update(obat)
          .set({ stok: sql`${obat.stok} - ${item.jumlah}` })
          .where(eq(obat.id_obat, item.id_obat));
      }
      
      return newTx;
    });
  }
  
  async getStats(): Promise<{ total_obat: number; total_transaksi: number; total_supplier: number }> {
    const [obatCount] = await db.select({ count: sql<number>`count(*)` }).from(obat);
    const [transaksiCount] = await db.select({ count: sql<number>`count(*)` }).from(transaksi);
    const [supplierCount] = await db.select({ count: sql<number>`count(*)` }).from(supplier);
    
    return {
      total_obat: Number(obatCount.count),
      total_transaksi: Number(transaksiCount.count),
      total_supplier: Number(supplierCount.count)
    };
  }
}

export const storage = new DatabaseStorage();
