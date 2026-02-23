import { Home, ShoppingCart, Package, FolderOpen, FileText } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';

export default function HomePage() {
  const navigate = useNavigate();

  const menuItems = [
    {
      icon: ShoppingCart,
      label: 'Ponto de Venda',
      description: 'Realizar vendas',
      path: '/pdv',
      color: 'bg-blue-500 hover:bg-blue-600',
    },
    {
      icon: Package,
      label: 'Produtos',
      description: 'Cadastrar produtos',
      path: '/produtos',
      color: 'bg-green-500 hover:bg-green-600',
    },
    {
      icon: FolderOpen,
      label: 'Categorias',
      description: 'Gerenciar categorias',
      path: '/categorias',
      color: 'bg-purple-500 hover:bg-purple-600',
    },
    {
      icon: FileText,
      label: 'Relatórios',
      description: 'Vendas e estatísticas',
      path: '/relatorios',
      color: 'bg-orange-500 hover:bg-orange-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4">
            <Home className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Sistema PDV
          </h1>
          <p className="text-lg text-gray-600">
            Bazar - Gestão Simplificada
          </p>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`${item.color} text-white rounded-2xl p-6 text-left transition-all transform active:scale-95 shadow-lg hover:shadow-xl`}
                aria-label={`Ir para ${item.label}`}
              >
                <div className="flex items-start gap-4">
                  <div className="bg-white/20 rounded-xl p-3">
                    <Icon className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-xl font-bold mb-1">
                      {item.label}
                    </h2>
                    <p className="text-white/90 text-sm">
                      {item.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-gray-500 text-sm">
          <p>Sistema otimizado para dispositivos móveis</p>
        </div>
      </div>
    </div>
  );
}
