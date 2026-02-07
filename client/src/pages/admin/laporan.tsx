import { LayoutAdmin } from "@/components/LayoutAdmin";
import { useTransaksi } from "@/hooks/use-inventory";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { FileText } from "lucide-react";

export default function AdminLaporan() {
  const { data: transaksiList, isLoading } = useTransaksi();

  const totalRevenue = transaksiList?.reduce((acc, curr) => acc + curr.total_harga, 0) || 0;

  return (
    <LayoutAdmin>
       <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold font-display text-gray-900">Laporan Penjualan</h2>
          <p className="text-muted-foreground">Rekap transaksi penjualan apotek.</p>
        </div>

        <Card className="bg-primary text-primary-foreground border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-medium text-primary-foreground/90">Total Pendapatan</CardTitle>
            <FileText className="w-6 h-6 text-primary-foreground/80" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">Rp {totalRevenue.toLocaleString()}</div>
            <p className="text-sm text-primary-foreground/70 mt-1">Dari {transaksiList?.length || 0} transaksi</p>
          </CardContent>
        </Card>

        <div className="bg-white rounded-xl shadow-sm border p-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID Transaksi</TableHead>
                <TableHead>Tanggal</TableHead>
                <TableHead>Metode Pembayaran</TableHead>
                <TableHead className="text-right">Total Harga</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center h-24">Loading...</TableCell></TableRow>
              ) : transaksiList?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center h-24 text-muted-foreground">Belum ada transaksi.</TableCell></TableRow>
              ) : (
                transaksiList?.map((t) => (
                  <TableRow key={t.id_transaksi}>
                    <TableCell className="font-mono text-xs">TRX-{t.id_transaksi}</TableCell>
                    <TableCell>{format(new Date(t.tanggal_transaksi), 'dd/MM/yyyy HH:mm')}</TableCell>
                    <TableCell className="capitalize">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${t.metode_pembayaran === 'cash' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                        {t.metode_pembayaran}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-semibold">Rp {t.total_harga.toLocaleString()}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </LayoutAdmin>
  );
}
