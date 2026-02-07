import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { user } from "@shared/schema";
import MemoryStore from "memorystore";

const SessionStore = MemoryStore(session);

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Auth Setup
  app.use(session({
    secret: process.env.SESSION_SECRET || "apotek_secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 86400000 },
    store: new SessionStore({
      checkPeriod: 86400000
    }),
  }));
  
  app.use(passport.initialize());
  app.use(passport.session());
  
  passport.use(new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user) return done(null, false, { message: "Incorrect username" });
      // In a real app, use bcrypt. For this acadamic requirement, we'll assume simple comparison 
      // or handle plaintext if that's what user implied, but let's do simple strict equality for now
      // as no hashing helper was requested, but we should be safe.
      if (user.password !== password) return done(null, false, { message: "Incorrect password" });
      return done(null, user);
    } catch (err) {
      return done(err);
    }
  }));
  
  passport.serializeUser((user: any, done) => done(null, user.id_user));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // Auth Routes
  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.json(req.user);
  });
  
  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ message: "Logged out" });
    });
  });
  
  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(req.user);
  });

  // Middleware to protect routes
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) return next();
    res.sendStatus(401);
  };
  
  const requireAdmin = (req: any, res: any, next: any) => {
    if (req.isAuthenticated() && req.user.role === 'admin') return next();
    res.sendStatus(403);
  };

  // API Routes
  
  // Stats
  app.get(api.stats.get.path, requireAdmin, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // Kategori
  app.get(api.kategori.list.path, requireAuth, async (req, res) => {
    const list = await storage.getKategoriList();
    res.json(list);
  });
  
  app.post(api.kategori.create.path, requireAdmin, async (req, res) => {
    const data = api.kategori.create.input.parse(req.body);
    const result = await storage.createKategori(data);
    res.status(201).json(result);
  });
  
  app.put(api.kategori.update.path, requireAdmin, async (req, res) => {
    const data = api.kategori.update.input.parse(req.body);
    const result = await storage.updateKategori(Number(req.params.id), data);
    res.json(result);
  });
  
  app.delete(api.kategori.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteKategori(Number(req.params.id));
    res.sendStatus(204);
  });

  // Supplier
  app.get(api.supplier.list.path, requireAuth, async (req, res) => {
    const list = await storage.getSupplierList();
    res.json(list);
  });
  
  app.post(api.supplier.create.path, requireAdmin, async (req, res) => {
    const data = api.supplier.create.input.parse(req.body);
    const result = await storage.createSupplier(data);
    res.status(201).json(result);
  });
  
  app.put(api.supplier.update.path, requireAdmin, async (req, res) => {
    const data = api.supplier.update.input.parse(req.body);
    const result = await storage.updateSupplier(Number(req.params.id), data);
    res.json(result);
  });
  
  app.delete(api.supplier.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteSupplier(Number(req.params.id));
    res.sendStatus(204);
  });

  // Obat
  app.get(api.obat.list.path, requireAuth, async (req, res) => {
    const list = await storage.getObatList();
    res.json(list);
  });
  
  app.get(api.obat.get.path, requireAuth, async (req, res) => {
    const item = await storage.getObat(Number(req.params.id));
    if (!item) return res.sendStatus(404);
    res.json(item);
  });

  app.post(api.obat.create.path, requireAdmin, async (req, res) => {
    const data = api.obat.create.input.parse(req.body);
    const result = await storage.createObat(data);
    res.status(201).json(result);
  });
  
  app.put(api.obat.update.path, requireAdmin, async (req, res) => {
    const data = api.obat.update.input.parse(req.body);
    const result = await storage.updateObat(Number(req.params.id), data);
    res.json(result);
  });
  
  app.delete(api.obat.delete.path, requireAdmin, async (req, res) => {
    await storage.deleteObat(Number(req.params.id));
    res.sendStatus(204);
  });

  // Stok Masuk
  app.post(api.stokMasuk.create.path, requireAdmin, async (req, res) => {
    const data = api.stokMasuk.create.input.parse(req.body);
    const result = await storage.createStokMasuk(data);
    res.status(201).json(result);
  });

  // Transaksi
  app.get(api.transaksi.list.path, requireAuth, async (req, res) => {
    const list = await storage.getTransaksiList();
    res.json(list);
  });

  app.post(api.transaksi.create.path, requireAuth, async (req, res) => {
    const data = api.transaksi.create.input.parse(req.body);
    const user = req.user as any;
    const result = await storage.createTransaksi(user.id_user, data);
    res.status(201).json(result);
  });

  app.get(api.transaksi.get.path, requireAuth, async (req, res) => {
    const id = Number(req.params.id);
    const tx = await storage.getTransaksi(id);
    if (!tx) return res.sendStatus(404);
    
    const details = await storage.getDetailTransaksi(id);
    const kasir = await storage.getUser(tx.id_user);
    
    // Enrich details with Obat info
    const enrichedDetails = await Promise.all(details.map(async (d) => {
      const obat = await storage.getObat(d.id_obat);
      return { detail: d, obat: obat! };
    }));

    res.json({
      transaksi: tx,
      details: enrichedDetails,
      kasir: kasir!
    });
  });

  // Seed Data (if empty)
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const users = await storage.getUserByUsername("admin");
  if (!users) {
    console.log("Seeding database...");
    await storage.createUser({
      username: "admin",
      password: "admin123", // In production, hash this!
      nama_user: "Administrator",
      role: "admin"
    });
    
    await storage.createUser({
      username: "kasir",
      password: "kasir123",
      nama_user: "Kasir Utama",
      role: "kasir"
    });
    
    const kat1 = await storage.createKategori({ nama_kategori: "Obat Keras", keterangan: "Harus resep dokter" });
    const kat2 = await storage.createKategori({ nama_kategori: "Obat Bebas", keterangan: "Dijual bebas" });
    
    const sup1 = await storage.createSupplier({ nama_supplier: "PT. Kimia Farma", alamat: "Jakarta", no_telp: "021-123456", email: "contact@kimiafarma.com" });
    
    await storage.createObat({
      barcode: "899123456",
      nama_obat: "Paracetamol 500mg",
      id_kategori: kat2.id_kategori,
      id_supplier: sup1.id_supplier,
      harga_beli: 5000,
      harga_jual: 8000,
      stok: 100,
      tanggal_expired: "2026-12-31"
    });

    await storage.createObat({
      barcode: "899654321",
      nama_obat: "Amoxicillin 500mg",
      id_kategori: kat1.id_kategori,
      id_supplier: sup1.id_supplier,
      harga_beli: 15000,
      harga_jual: 20000,
      stok: 50,
      tanggal_expired: "2025-06-30"
    });
    
    console.log("Seeding complete.");
  }
}
