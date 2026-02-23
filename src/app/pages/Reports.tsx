import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Calendar, TrendingUp, DollarSign, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { getSales } from '../utils/storage';
import { Sale } from '../types';
import { format, startOfDay, endOfDay, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { ptBR } from 'date-fns/locale';

type FilterPeriod = 'today' | 'month' | 'all';

export default function ReportsPage() {
  const navigate = useNavigate();
  const [sales, setSales] = useState<Sale[]>([]);
  const [filterPeriod, setFilterPeriod] = useState<FilterPeriod>('today');

  useEffect(() => {
    setSales(getSales());
  }, []);

  const filteredSales = useMemo(() => {
    const now = new Date();
    
    switch (filterPeriod) {
      case 'today':
        return sales.filter((sale) => {
          const saleDate = new Date(sale.date);
          return isWithinInterval(saleDate, {
            start: startOfDay(now),
            end: endOfDay(now),
          });
        });
      case 'month':
        return sales.filter((sale) => {
          const saleDate = new Date(sale.date);
          return isWithinInterval(saleDate, {
            start: startOfMonth(now),
            end: endOfMonth(now),
          });
        });
      case 'all':
      default:
        return sales;
    }
  }, [sales, filterPeriod]);

  const stats = useMemo(() => {
    const total = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
    const count = filteredSales.length;
    const itemsCount = filteredSales.reduce(
      (sum, sale) => sum + sale.items.reduce((s, item) => s + item.quantity, 0),
      0
    );
    const average = count > 0 ? total / count : 0;

    return { total, count, itemsCount, average };
  }, [filteredSales]);

  const getPeriodLabel = () => {
    switch (filterPeriod) {
      case 'today':
        return 'Hoje';
      case 'month':
        return 'Este Mês';
      case 'all':
        return 'Todas as Vendas';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            aria-label="Voltar"
            className="rounded-full"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">
            Relatórios
          </h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-6">
        {/* Filter */}
        <div className="bg-white rounded-2xl shadow-sm p-4 mb-6">
          <label htmlFor="period" className="text-base font-semibold text-gray-700 mb-3 block">
            Período
          </label>
          <Select value={filterPeriod} onValueChange={(value) => setFilterPeriod(value as FilterPeriod)}>
            <SelectTrigger id="period" className="text-lg h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today" className="text-lg">
                Hoje
              </SelectItem>
              <SelectItem value="month" className="text-lg">
                Este Mês
              </SelectItem>
              <SelectItem value="all" className="text-lg">
                Todas as Vendas
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-green-100 text-sm mb-1">Total de Vendas</p>
                <p className="text-3xl font-bold">
                  R$ {stats.total.toFixed(2)}
                </p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <DollarSign className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-blue-100 text-sm mb-1">Número de Vendas</p>
                <p className="text-3xl font-bold">{stats.count}</p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <ShoppingBag className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-purple-100 text-sm mb-1">Ticket Médio</p>
                <p className="text-3xl font-bold">
                  R$ {stats.average.toFixed(2)}
                </p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-orange-100 text-sm mb-1">Itens Vendidos</p>
                <p className="text-3xl font-bold">{stats.itemsCount}</p>
              </div>
              <div className="bg-white/20 rounded-xl p-3">
                <Calendar className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Sales List */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">
              Histórico - {getPeriodLabel()}
            </h2>
          </div>

          <div className="divide-y divide-gray-200">
            {filteredSales.length === 0 ? (
              <div className="p-8 text-center">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500 text-lg">
                  Nenhuma venda neste período
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  As vendas realizadas aparecerão aqui
                </p>
              </div>
            ) : (
              filteredSales
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((sale) => {
                  const saleDate = new Date(sale.date);
                  const itemsCount = sale.items.reduce((sum, item) => sum + item.quantity, 0);
                  
                  return (
                    <div key={sale.id} className="p-4 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold text-gray-900 text-lg">
                            Venda #{sale.id.slice(-6)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {format(saleDate, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-bold text-green-600">
                            R$ {sale.total.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-500">
                            {itemsCount} {itemsCount === 1 ? 'item' : 'itens'}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        {sale.items.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2"
                          >
                            <span className="text-gray-700">
                              {item.quantity}x {item.productName}
                            </span>
                            <span className="font-semibold text-gray-900">
                              R$ {(item.quantity * item.unitPrice).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
