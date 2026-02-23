import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingCart, Plus, Minus, Trash2, Check } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';
import { getCategories, getProducts, addSale } from '../utils/storage';
import { Category, Product, SaleItem, Sale } from '../types';

export default function PDVPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [cart, setCart] = useState<SaleItem[]>([]);

  useEffect(() => {
    setCategories(getCategories());
    setProducts(getProducts());
  }, []);

  const filteredProducts = selectedCategory
    ? products.filter((p) => p.categoryId === selectedCategory)
    : products;

  const addToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.productId === product.id);
    
    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
        },
      ]);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(
      cart
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  const finalizeSale = () => {
    if (cart.length === 0) {
      toast.error('Adicione produtos ao carrinho');
      return;
    }

    const sale: Sale = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      items: cart,
      total: getTotal(),
    };

    addSale(sale);
    setCart([]);
    toast.success('Venda finalizada com sucesso!', {
      description: `Total: R$ ${sale.total.toFixed(2)}`,
    });
  };

  const getCategoryById = (id: string) => {
    return categories.find((c) => c.id === id);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
            aria-label="Voltar"
            className="rounded-full"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-900 flex-1">
            Ponto de Venda
          </h1>
          <div className="bg-blue-100 text-blue-900 px-4 py-2 rounded-xl font-bold">
            {cart.length} {cart.length === 1 ? 'item' : 'itens'}
          </div>
        </div>

        {/* Categories Filter */}
        <div className="px-4 pb-4 overflow-x-auto">
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedCategory(null)}
              className={`px-4 py-2 rounded-full whitespace-nowrap font-semibold transition-all ${
                selectedCategory === null
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Todos
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap font-semibold transition-all flex items-center gap-2 ${
                  selectedCategory === category.id
                    ? 'ring-2 ring-gray-900 ring-offset-2'
                    : 'hover:scale-105'
                }`}
                style={{
                  backgroundColor:
                    selectedCategory === category.id ? category.color : `${category.color}40`,
                  color: selectedCategory === category.id ? 'white' : category.color,
                }}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: category.color }}
                />
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Products Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {products.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center">
              <ShoppingCart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg mb-2">
                Nenhum produto cadastrado
              </p>
              <Button
                variant="link"
                onClick={() => navigate('/produtos')}
                className="text-blue-600"
              >
                Cadastrar produtos
              </Button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center">
              <p className="text-gray-500 text-lg">
                Nenhum produto nesta categoria
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filteredProducts.map((product) => {
                const category = getCategoryById(product.categoryId);
                const cartItem = cart.find((item) => item.productId === product.id);
                
                return (
                  <button
                    key={product.id}
                    onClick={() => addToCart(product)}
                    className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-all active:scale-95 text-left relative overflow-hidden"
                    aria-label={`Adicionar ${product.name} ao carrinho`}
                  >
                    <div
                      className="absolute top-0 left-0 right-0 h-2"
                      style={{ backgroundColor: category?.color || '#666' }}
                    />
                    <div className="mt-2">
                      <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 min-h-[2.5rem]">
                        {product.name}
                      </h3>
                      <p className="text-xl font-bold text-green-600 mb-2">
                        R$ {product.price.toFixed(2)}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {category?.name}
                      </p>
                      {cartItem && (
                        <div className="mt-2 bg-blue-100 text-blue-900 rounded-lg px-2 py-1 text-sm font-bold text-center">
                          {cartItem.quantity} no carrinho
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Cart Sidebar */}
        <div className="lg:w-96 bg-white border-t lg:border-t-0 lg:border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Carrinho</h2>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {cart.length === 0 ? (
              <div className="text-center py-12">
                <ShoppingCart className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Carrinho vazio</p>
                <p className="text-sm text-gray-400 mt-1">
                  Adicione produtos para começar
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="bg-gray-50 rounded-xl p-3 space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0 pr-2">
                        <h3 className="font-semibold text-gray-900 text-sm">
                          {item.productName}
                        </h3>
                        <p className="text-sm text-gray-600">
                          R$ {item.unitPrice.toFixed(2)} cada
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromCart(item.productId)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full flex-shrink-0 w-8 h-8"
                        aria-label={`Remover ${item.productName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateQuantity(item.productId, -1)}
                          className="w-9 h-9 rounded-full"
                          aria-label="Diminuir quantidade"
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                        <span className="text-lg font-bold text-gray-900 w-8 text-center">
                          {item.quantity}
                        </span>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => updateQuantity(item.productId, 1)}
                          className="w-9 h-9 rounded-full"
                          aria-label="Aumentar quantidade"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">
                          R$ {(item.quantity * item.unitPrice).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total and Checkout */}
          <div className="border-t border-gray-200 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-700">Total:</span>
              <span className="text-3xl font-bold text-green-600">
                R$ {getTotal().toFixed(2)}
              </span>
            </div>
            <Button
              onClick={finalizeSale}
              disabled={cart.length === 0}
              className="w-full h-14 text-lg bg-green-600 hover:bg-green-700 disabled:bg-gray-300"
            >
              <Check className="w-5 h-5 mr-2" />
              Finalizar Venda
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
