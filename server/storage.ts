import { db } from "./db";
import {
  user,
  kategori,
  supplier,
  obat,
  stok_masuk,
  transaksi,
  detail_transaksi,
  type User,
  type Kategori,
  type Supplier,
  type Obat,
  type StokMasuk,
  type Transaksi,
  type DetailTransaksi,
  type LoginRequest,
  type CheckoutRequest,
} from "@shared/schema";
import { eq, desc, sql } from "drizzle-orm";

export class DatabaseStorage {
  // ======================
  // USER
  // ======================
  async getUser(id: number): Promise<User | undefined> {
    const [found] = await db.select().from(user).where(eq(user.id_user, id));
    return found;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [found] = await db
      .select()
      .from(user)
      .where(eq(user.username, username));
    return found;
  }

  async createUser(data: typeof user.$inferInsert): Promise<User> {
    await db.insert(user).values(data);

    const [created] = await db
      .select()
      .from(user)
      .where(eq(user.username, data.username))
      .limit(1);

    return created;
  }

  // ======================
  // KATEGORI
  // ======================
  async getKategoriList(): Promise<Kategori[]> {
    return db.select().from(kategori);
  }

  async createKategori(data: typeof kategori.$inferInsert): Promise<Kategori> {
    await db.insert(kategori).values(data);

    const [created] = await db
      .select()
      .from(kategori)
      .where(eq(kategori.nama_kategori, data.nama_kategori))
      .orderBy(desc(kategori.id_kategori))
      .limit(1);

    return created;
  }

  async updateKategori(
    id: number,
    data: Partial<typeof kategori.$inferInsert>,
  ): Promise<Kategori> {
    await db.update(kategori).set(data).where(eq(kategori.id_kategori, id));
    const [row] = await db
      .select()
      .from(kategori)
      .where(eq(kategori.id_kategori, id));
    return row;
  }

  async deleteKategori(id: number): Promise<void> {
    await db.delete(kategori).where(eq(kategori.id_kategori, id));
  }

  // ======================
  // SUPPLIER
  // ======================
  async getSupplierList(): Promise<Supplier[]> {
    return db.select().from(supplier);
  }

  async createSupplier(data: typeof supplier.$inferInsert): Promise<Supplier> {
    await db.insert(supplier).values(data);

    const [row] = await db
      .select()
      .from(supplier)
      .where(eq(supplier.nama_supplier, data.nama_supplier))
      .orderBy(desc(supplier.id_supplier))
      .limit(1);

    return row;
  }

  async updateSupplier(
    id: number,
    data: Partial<typeof supplier.$inferInsert>,
  ): Promise<Supplier> {
    await db.update(supplier).set(data).where(eq(supplier.id_supplier, id));
    const [row] = await db
      .select()
      .from(supplier)
      .where(eq(supplier.id_supplier, id));
    return row;
  }

  async deleteSupplier(id: number): Promise<void> {
    await db.delete(supplier).where(eq(supplier.id_supplier, id));
  }

  // ======================
  // OBAT
  // ======================
  async getObatList(): Promise<Obat[]> {
    return db.select().from(obat);
  }

  async getObat(id: number): Promise<Obat | undefined> {
    const [row] = await db.select().from(obat).where(eq(obat.id_obat, id));
    return row;
  }

  async getObatByBarcode(barcode: string): Promise<Obat | undefined> {
    const [row] = await db.select().from(obat).where(eq(obat.barcode, barcode));
    return row;
  }

  async createObat(data: typeof obat.$inferInsert): Promise<Obat> {
    await db.insert(obat).values(data);

    const [row] = await db
      .select()
      .from(obat)
      .where(eq(obat.barcode, data.barcode)) // barcode UNIQUE 👍
      .limit(1);

    return row;
  }

  async updateObat(
    id: number,
    data: Partial<typeof obat.$inferInsert>,
  ): Promise<Obat> {
    await db.update(obat).set(data).where(eq(obat.id_obat, id));
    const [row] = await db.select().from(obat).where(eq(obat.id_obat, id));
    return row;
  }

  async deleteObat(id: number): Promise<void> {
    await db.delete(obat).where(eq(obat.id_obat, id));
  }

  // ======================
  // STOK MASUK
  // ======================
  async createStokMasuk(
    data: typeof stok_masuk.$inferInsert,
  ): Promise<StokMasuk> {
    return db.transaction(async (tx) => {
      await tx.insert(stok_masuk).values(data);

      await tx
        .update(obat)
        .set({ stok: sql`${obat.stok} + ${data.jumlah}` })
        .where(eq(obat.id_obat, data.id_obat));

      const [row] = await tx
        .select()
        .from(stok_masuk)
        .orderBy(desc(stok_masuk.id_stok_masuk))
        .limit(1);

      return row;
    });
  }

  // ======================
  // TRANSAKSI
  // ======================
  async getTransaksiList(): Promise<Transaksi[]> {
    return db
      .select()
      .from(transaksi)
      .orderBy(desc(transaksi.tanggal_transaksi));
  }

  async getTransaksi(id: number): Promise<Transaksi | undefined> {
    const [row] = await db
      .select()
      .from(transaksi)
      .where(eq(transaksi.id_transaksi, id));
    return row;
  }

  async getDetailTransaksi(id_transaksi: number): Promise<DetailTransaksi[]> {
    return db
      .select()
      .from(detail_transaksi)
      .where(eq(detail_transaksi.id_transaksi, id_transaksi));
  }

  async createTransaksi(
    userId: number,
    data: CheckoutRequest,
  ): Promise<Transaksi> {
    return db.transaction(async (tx) => {
      let total = 0;

      for (const item of data.items) {
        const [med] = await tx
          .select()
          .from(obat)
          .where(eq(obat.id_obat, item.id_obat));

        if (!med || med.stok < item.jumlah) {
          throw new Error("Stok tidak cukup");
        }
        total += med.harga_jual * item.jumlah;
      }

      await tx.insert(transaksi).values({
        id_user: userId,
        total_harga: total,
        metode_pembayaran: data.metode_pembayaran,
        tanggal_transaksi: new Date(),
      });

      const [trx] = await tx
        .select()
        .from(transaksi)
        .orderBy(desc(transaksi.id_transaksi))
        .limit(1);

      for (const item of data.items) {
        const [med] = await tx
          .select()
          .from(obat)
          .where(eq(obat.id_obat, item.id_obat));

        await tx.insert(detail_transaksi).values({
          id_transaksi: trx.id_transaksi,
          id_obat: item.id_obat,
          jumlah: item.jumlah,
          harga_satuan: med.harga_jual,
          subtotal: med.harga_jual * item.jumlah,
        });

        await tx
          .update(obat)
          .set({ stok: sql`${obat.stok} - ${item.jumlah}` })
          .where(eq(obat.id_obat, item.id_obat));
      }

      return trx;
    });
  }

  // ======================
  // STATS
  // ======================
  async getStats() {
    const [o] = await db.select({ c: sql<number>`count(*)` }).from(obat);
    const [t] = await db.select({ c: sql<number>`count(*)` }).from(transaksi);
    const [s] = await db.select({ c: sql<number>`count(*)` }).from(supplier);

    return {
      total_obat: Number(o.c),
      total_transaksi: Number(t.c),
      total_supplier: Number(s.c),
    };
  }
}

export const storage = new DatabaseStorage();
