import { LayoutKasir } from "@/components/LayoutKasir";
import { useObat, useCreateTransaksi } from "@/hooks/use-inventory";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Search, ShoppingCart, Plus, Minus, Trash2, CheckCircle } from "lucide-react";
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type CartItem = {
  id_obat: number;
  nama_obat: string;
  harga_jual: number;
  qty: number;
  stok_max: number;
};

export default function KasirPOS() {
  const { data: obatList, isLoading } = useObat();
  const createTransaksi = useCreateTransaksi();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "transfer">("cash");
  const [successData, setSuccessData] = useState<any>(null);

  const filteredObat = obatList?.filter(item => 
    (item.nama_obat.toLowerCase().includes(search.toLowerCase()) || 
    item.barcode.includes(search)) && item.stok > 0
  );

  const addToCart = (obat: any) => {
    setCart(prev => {
      const existing = prev.find(item => item.id_obat === obat.id_obat);
      if (existing) {
        if (existing.qty >= obat.stok) {
          toast({ variant: "destructive", title: "Stok Habis", description: "Tidak bisa menambah lebih dari stok tersedia." });
          return prev;
        }
        return prev.map(item => item.id_obat === obat.id_obat ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { 
        id_obat: obat.id_obat, 
        nama_obat: obat.nama_obat, 
        harga_jual: obat.harga_jual, 
        qty: 1,
        stok_max: obat.stok
      }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id_obat === id) {
        const newQty = item.qty + delta;
        if (newQty > item.stok_max) return item;
        if (newQty < 1) return item;
        return { ...item, qty: newQty };
      }
      return item;
    }));
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id_obat !== id));
  };

  const total = cart.reduce((acc, item) => acc + (item.harga_jual * item.qty), 0);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setCheckoutOpen(true);
  };

  const confirmCheckout = () => {
    const payload = {
      items: cart.map(item => ({ id_obat: item.id_obat, jumlah: item.qty })),
      metode_pembayaran: paymentMethod
    };

    createTransaksi.mutate(payload, {
      onSuccess: (data) => {
        setSuccessData({ ...data, items: [...cart], total, paymentMethod });
        setCart([]);
        setCheckoutOpen(false);
      }
    });
  };

  if (successData) {
    return (
      <LayoutKasir>
        <div className="max-w-md mx-auto pt-10 text-center space-y-6">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto animate-in-fade">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Pembayaran Berhasil!</h2>
            <p className="text-muted-foreground mt-2">Transaksi telah tercatat.</p>
          </div>
          
          <Card className="text-left border-dashed">
            <CardContent className="p-6 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">ID Transaksi</span>
                <span className="font-mono font-medium">#{successData.id_transaksi}</span>
              </div>
              <Separator />
              <div className="space-y-2">
                {successData.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span>{item.qty}x {item.nama_obat}</span>
                    <span>Rp {(item.qty * item.harga_jual).toLocaleString()}</span>
                  </div>
                ))}
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-lg">
                <span>Total</span>
                <span>Rp {successData.total.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          <div className="flex gap-4">
            <Button variant="outline" className="flex-1" onClick={() => window.print()}>Cetak Struk</Button>
            <Button className="flex-1" onClick={() => setSuccessData(null)}>Transaksi Baru</Button>
          </div>
        </div>
      </LayoutKasir>
    );
  }

  return (
    <LayoutKasir>
      <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
        {/* Product List */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Cari obat atau scan barcode..." 
              className="pl-9 h-12 text-lg rounded-xl shadow-sm border-gray-200"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          <ScrollArea className="flex-1 pr-4">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pb-4">
              {filteredObat?.map((obat) => (
                <Card 
                  key={obat.id_obat} 
                  className="cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all active:scale-95"
                  onClick={() => addToCart(obat)}
                >
                  <CardContent className="p-4 flex flex-col justify-between h-full min-h-[140px]">
                    <div>
                      <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight mb-1">{obat.nama_obat}</h3>
                      <p className="text-xs text-gray-500 font-mono mb-2">{obat.barcode}</p>
                    </div>
                    <div>
                      <p className="font-bold text-primary">Rp {obat.harga_jual.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground mt-1">Stok: {obat.stok}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredObat?.length === 0 && (
                <div className="col-span-full text-center py-10 text-muted-foreground">
                  Obat tidak ditemukan.
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Cart Section */}
        <div className="lg:col-span-1 flex flex-col h-full bg-white rounded-xl shadow-lg border overflow-hidden">
          <div className="p-4 bg-primary text-primary-foreground flex items-center gap-2">
            <ShoppingCart className="w-5 h-5" />
            <h2 className="font-bold">Keranjang Belanja</h2>
          </div>

          <ScrollArea className="flex-1 p-4">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-4 min-h-[300px]">
                <ShoppingCart className="w-16 h-16 opacity-20" />
                <p>Keranjang kosong</p>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.id_obat} className="flex gap-3 bg-gray-50 p-3 rounded-lg border">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm truncate">{item.nama_obat}</h4>
                      <p className="text-xs text-primary font-bold">Rp {item.harga_jual.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.id_obat, -1)}>
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-6 text-center text-sm font-bold">{item.qty}</span>
                      <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQty(item.id_obat, 1)}>
                        <Plus className="w-3 h-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500 hover:text-red-600" onClick={() => removeFromCart(item.id_obat)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          <div className="p-4 bg-gray-50 border-t space-y-4">
            <div className="flex justify-between items-center text-lg font-bold text-gray-900">
              <span>Total Tagihan</span>
              <span>Rp {total.toLocaleString()}</span>
            </div>
            <Button 
              className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20" 
              onClick={handleCheckout}
              disabled={cart.length === 0}
            >
              Bayar Sekarang
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Konfirmasi Pembayaran</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex justify-between items-center text-xl font-bold">
              <span>Total</span>
              <span className="text-primary">Rp {total.toLocaleString()}</span>
            </div>
            <div className="space-y-3">
              <Label>Metode Pembayaran</Label>
              <RadioGroup value={paymentMethod} onValueChange={(v: any) => setPaymentMethod(v)} className="grid grid-cols-2 gap-4">
                <div>
                  <RadioGroupItem value="cash" id="cash" className="peer sr-only" />
                  <Label
                    htmlFor="cash"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary cursor-pointer text-center"
                  >
                    <span>Tunai (Cash)</span>
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="transfer" id="transfer" className="peer sr-only" />
                  <Label
                    htmlFor="transfer"
                    className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:text-primary cursor-pointer text-center"
                  >
                    <span>Transfer Bank</span>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCheckoutOpen(false)}>Batal</Button>
            <Button onClick={confirmCheckout} disabled={createTransaksi.isPending}>
              {createTransaksi.isPending ? "Memproses..." : "Proses Pembayaran"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </LayoutKasir>
  );
}
