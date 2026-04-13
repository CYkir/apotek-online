// import { pgTable, text, serial, integer, date, timestamp, decimal, mysqlEnum } from "drizzle-orm/pg-core";
import {
  mysqlTable,
  int,
  varchar,
  date,
  timestamp,
} from "drizzle-orm/mysql-core";

import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// ==============================
// DATABASE (WAJIB SESUAI)
// ==============================

// Tabel: user
export const user = mysqlTable("user", {
  id_user: int("id_user").primaryKey().autoincrement(),
  username: varchar("username", { length: 50 }).notNull().unique(),
  password: varchar("password", { length: 255 }).notNull(),
  nama_user: varchar("nama_user", { length: 100 }).notNull(),
  role: varchar("role", { length: 20 }).notNull(),
});


// Tabel: kategori
export const kategori = mysqlTable("kategori", {
  id_kategori: int("id_kategori").primaryKey().autoincrement(),
  nama_kategori: varchar("nama_kategori", { length: 100 }).notNull(),
  keterangan: varchar("keterangan", { length: 255 }),
});


// Tabel: supplier
export const supplier = mysqlTable("supplier", {
  id_supplier: int("id_supplier").primaryKey().autoincrement(),
  nama_supplier: varchar("nama_supplier", { length: 100 }).notNull(),
  alamat: varchar("alamat", { length: 255 }),
  no_telp: varchar("no_telp", { length: 20 }),
  email: varchar("email", { length: 100 }),
});


// Tabel: obat
export const obat = mysqlTable("obat", {
  id_obat: int("id_obat").primaryKey().autoincrement(),
  barcode: varchar("barcode", { length: 50 }).notNull().unique(),
  nama_obat: varchar("nama_obat", { length: 150 }).notNull(),
  id_kategori: int("id_kategori").references(() => kategori.id_kategori),
  id_supplier: int("id_supplier").references(() => supplier.id_supplier),
  harga_beli: int("harga_beli").notNull(),
  harga_jual: int("harga_jual").notNull(),
  stok: int("stok").notNull().default(0),
  tanggal_expired: date("tanggal_expired").notNull(),
});


// Tabel: stok_masuk
export const stok_masuk = mysqlTable("stok_masuk", {
  id_stok_masuk: int("id_stok_masuk").primaryKey().autoincrement(),
  id_obat: int("id_obat")
    .notNull()
    .references(() => obat.id_obat),
  id_supplier: int("id_supplier").references(() => supplier.id_supplier),
  jumlah: int("jumlah").notNull(),
  tanggal_masuk: date("tanggal_masuk").notNull(),
});


// Tabel: transaksi
export const transaksi = mysqlTable("transaksi", {
  id_transaksi: int("id_transaksi").primaryKey().autoincrement(),
  tanggal_transaksi: timestamp("tanggal_transaksi").defaultNow().notNull(),
  id_user: int("id_user")
    .notNull()
    .references(() => user.id_user),
  total_harga: int("total_harga").notNull(),
  metode_pembayaran: varchar("metode_pembayaran", { length: 20 }).notNull(), // cash | transfer
});


// Tabel: detail_transaksi
export const detail_transaksi = mysqlTable("detail_transaksi", {
  id_detail: int("id_detail").primaryKey().autoincrement(),
  id_transaksi: int("id_transaksi")
    .notNull()
    .references(() => transaksi.id_transaksi),
  id_obat: int("id_obat")
    .notNull()
    .references(() => obat.id_obat),
  jumlah: int("jumlah").notNull(),
  harga_satuan: int("harga_satuan").notNull(),
  subtotal: int("subtotal").notNull(),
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
export const insertObatSchema = createInsertSchema(obat, {
  tanggal_expired: z.coerce.date(),
});
export const insertStokMasukSchema = createInsertSchema(stok_masuk, {
  tanggal_masuk: z.coerce.date(),
});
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
