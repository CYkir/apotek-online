import { z } from 'zod';
import { 
  insertUserSchema, user, 
  insertKategoriSchema, kategori,
  insertSupplierSchema, supplier,
  insertObatSchema, obat,
  insertStokMasukSchema, stok_masuk,
  insertTransaksiSchema, transaksi,
  loginSchema, checkoutSchema
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: loginSchema,
      responses: {
        200: z.custom<typeof user.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/user' as const,
      responses: {
        200: z.custom<typeof user.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    }
  },
  kategori: {
    list: {
      method: 'GET' as const,
      path: '/api/kategori' as const,
      responses: { 200: z.array(z.custom<typeof kategori.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/kategori' as const,
      input: insertKategoriSchema,
      responses: { 201: z.custom<typeof kategori.$inferSelect>() },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/kategori/:id' as const,
      input: insertKategoriSchema.partial(),
      responses: { 200: z.custom<typeof kategori.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/kategori/:id' as const,
      responses: { 204: z.void() },
    },
  },
  supplier: {
    list: {
      method: 'GET' as const,
      path: '/api/supplier' as const,
      responses: { 200: z.array(z.custom<typeof supplier.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/supplier' as const,
      input: insertSupplierSchema,
      responses: { 201: z.custom<typeof supplier.$inferSelect>() },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/supplier/:id' as const,
      input: insertSupplierSchema.partial(),
      responses: { 200: z.custom<typeof supplier.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/supplier/:id' as const,
      responses: { 204: z.void() },
    },
  },
  obat: {
    list: {
      method: 'GET' as const,
      path: '/api/obat' as const,
      responses: { 200: z.array(z.custom<typeof obat.$inferSelect>()) },
    },
    get: {
      method: 'GET' as const,
      path: '/api/obat/:id' as const,
      responses: { 
        200: z.custom<typeof obat.$inferSelect>(),
        404: errorSchemas.notFound 
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/obat' as const,
      input: insertObatSchema,
      responses: { 201: z.custom<typeof obat.$inferSelect>() },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/obat/:id' as const,
      input: insertObatSchema.partial(),
      responses: { 200: z.custom<typeof obat.$inferSelect>() },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/obat/:id' as const,
      responses: { 204: z.void() },
    },
  },
  stokMasuk: {
    create: {
      method: 'POST' as const,
      path: '/api/stok-masuk' as const,
      input: insertStokMasukSchema,
      responses: { 201: z.custom<typeof stok_masuk.$inferSelect>() },
    },
  },
  transaksi: {
    list: {
      method: 'GET' as const,
      path: '/api/transaksi' as const,
      responses: { 200: z.array(z.custom<typeof transaksi.$inferSelect>()) },
    },
    create: {
      method: 'POST' as const,
      path: '/api/transaksi' as const,
      input: checkoutSchema,
      responses: { 201: z.custom<typeof transaksi.$inferSelect>() },
    },
    get: {
      method: 'GET' as const,
      path: '/api/transaksi/:id' as const,
      responses: { 
        200: z.object({
          transaksi: z.custom<typeof transaksi.$inferSelect>(),
          details: z.array(z.object({
            detail: z.custom<typeof import('./schema').DetailTransaksi>(),
            obat: z.custom<typeof obat.$inferSelect>(),
          })),
          kasir: z.custom<typeof user.$inferSelect>(),
        }),
        404: errorSchemas.notFound 
      },
    },
  },
  stats: {
    get: {
      method: 'GET' as const,
      path: '/api/stats' as const,
      responses: { 
        200: z.object({
          total_obat: z.number(),
          total_transaksi: z.number(),
          total_supplier: z.number(),
        }) 
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
