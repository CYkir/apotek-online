import { pgTable, text, serial, integer, date, timestamp, decimal, mysqlEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// ==============================
// DATABASE (WAJIB SESUAI)
// ==============================

// Tabel: user
export const user = pgTable("user", {
  id_user: serial("id_user").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  nama_user: text("nama_user").notNull(),
  role: text("role", { enum: ["admin", "kasir"] }).notNull(), // admin, kasir
});

// Tabel: kategori
export const kategori = pgTable("kategori", {
  id_kategori: serial("id_kategori").primaryKey(),
  nama_kategori: text("nama_kategori").notNull(),
  keterangan: text("keterangan"),
});

// Tabel: supplier
export const supplier = pgTable("supplier", {
  id_supplier: serial("id_supplier").primaryKey(),
  nama_supplier: text("nama_supplier").notNull(),
  alamat: text("alamat"),
  no_telp: text("no_telp"),
  email: text("email"),
});

// Tabel: obat
export const obat = pgTable("obat", {
  id_obat: serial("id_obat").primaryKey(),
  barcode: text("barcode").notNull().unique(),
  nama_obat: text("nama_obat").notNull(),
  id_kategori: integer("id_kategori").references(() => kategori.id_kategori),
  id_supplier: integer("id_supplier").references(() => supplier.id_supplier),
  harga_beli: integer("harga_beli").notNull(),
  harga_jual: integer("harga_jual").notNull(),
  stok: integer("stok").notNull().default(0),
  tanggal_expired: date("tanggal_expired").notNull(),
});

// Tabel: stok_masuk
export const stok_masuk = pgTable("stok_masuk", {
  id_stok_masuk: serial("id_stok_masuk").primaryKey(),
  id_obat: integer("id_obat").references(() => obat.id_obat).notNull(),
  id_supplier: integer("id_supplier").references(() => supplier.id_supplier),
  jumlah: integer("jumlah").notNull(),
  tanggal_masuk: date("tanggal_masuk").defaultNow().notNull(),
});

// Tabel: transaksi
export const transaksi = pgTable("transaksi", {
  id_transaksi: serial("id_transaksi").primaryKey(),
  tanggal_transaksi: timestamp("tanggal_transaksi").defaultNow().notNull(),
  id_user: integer("id_user").references(() => user.id_user).notNull(),
  total_harga: integer("total_harga").notNull(),
  metode_pembayaran: text("metode_pembayaran", { enum: ["cash", "transfer"] }).notNull(),
});

// Tabel: detail_transaksi
export const detail_transaksi = pgTable("detail_transaksi", {
  id_detail: serial("id_detail").primaryKey(),
  id_transaksi: integer("id_transaksi").references(() => transaksi.id_transaksi).notNull(),
  id_obat: integer("id_obat").references(() => obat.id_obat).notNull(),
  jumlah: integer("jumlah").notNull(),
  harga_satuan: integer("harga_satuan").notNull(),
  subtotal: integer("subtotal").notNull(),
});

// ==============================
// RELATIONS
// ==============================

export const obatRelations = relations(obat, ({ one }) => ({
  kategori: one(kategori, {
    fields: [obat.id_kategori],
    references: [kategori.id_kategori],
  }),
  supplier: one(supplier, {
    fields: [obat.id_supplier],
    references: [supplier.id_supplier],
  }),
}));

export const stokMasukRelations = relations(stok_masuk, ({ one }) => ({
  obat: one(obat, {
    fields: [stok_masuk.id_obat],
    references: [obat.id_obat],
  }),
  supplier: one(supplier, {
    fields: [stok_masuk.id_supplier],
    references: [supplier.id_supplier],
  }),
}));

export const transaksiRelations = relations(transaksi, ({ one, many }) => ({
  user: one(user, {
    fields: [transaksi.id_user],
    references: [user.id_user],
  }),
  details: many(detail_transaksi),
}));

export const detailTransaksiRelations = relations(detail_transaksi, ({ one }) => ({
  transaksi: one(transaksi, {
    fields: [detail_transaksi.id_transaksi],
    references: [transaksi.id_transaksi],
  }),
  obat: one(obat, {
    fields: [detail_transaksi.id_obat],
    references: [obat.id_obat],
  }),
}));

// ==============================
// SCHEMAS (ZOD)
// ==============================

export const insertUserSchema = createInsertSchema(user);
export const insertKategoriSchema = createInsertSchema(kategori);
export const insertSupplierSchema = createInsertSchema(supplier);
export const insertObatSchema = createInsertSchema(obat);
export const insertStokMasukSchema = createInsertSchema(stok_masuk);
export const insertTransaksiSchema = createInsertSchema(transaksi);
export const insertDetailTransaksiSchema = createInsertSchema(detail_transaksi);

export type User = typeof user.$inferSelect;
export type Kategori = typeof kategori.$inferSelect;
export type Supplier = typeof supplier.$inferSelect;
export type Obat = typeof obat.$inferSelect;
export type StokMasuk = typeof stok_masuk.$inferSelect;
export type Transaksi = typeof transaksi.$inferSelect;
export type DetailTransaksi = typeof detail_transaksi.$inferSelect;

// Special types for API interaction
export const loginSchema = z.object({
  username: z.string(),
  password: z.string(),
});

export const checkoutSchema = z.object({
  items: z.array(z.object({
    id_obat: z.number(),
    jumlah: z.number().min(1),
  })),
  metode_pembayaran: z.enum(["cash", "transfer"]),
});

export type LoginRequest = z.infer<typeof loginSchema>;
export type CheckoutRequest = z.infer<typeof checkoutSchema>;
