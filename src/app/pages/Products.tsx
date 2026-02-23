import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2, Edit } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { getCategories, getProducts, addProduct, updateProduct, deleteProduct } from '../utils/storage';
import { Category, Product } from '../types';

export default function ProductsPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setCategories(getCategories());
    setProducts(getProducts());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Digite um nome para o produto');
      return;
    }

    if (!price || parseFloat(price) <= 0) {
      toast.error('Digite um preço válido');
      return;
    }

    if (!categoryId) {
      toast.error('Selecione uma categoria');
      return;
    }

    const newProduct: Product = {
      id: editingId || Date.now().toString(),
      name: name.trim(),
      price: parseFloat(price),
      categoryId,
    };

    if (editingId) {
      updateProduct(newProduct);
      toast.success('Produto atualizado!');
    } else {
      addProduct(newProduct);
      toast.success('Produto cadastrado!');
    }

    setProducts(getProducts());
    resetForm();
  };

  const resetForm = () => {
    setName('');
    setPrice('');
    setCategoryId('');
    setEditingId(null);
  };

  const handleEdit = (product: Product) => {
    setName(product.name);
    setPrice(product.price.toString());
    setCategoryId(product.categoryId);
    setEditingId(product.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja realmente excluir este produto?')) {
      deleteProduct(id);
      setProducts(getProducts());
      if (editingId === id) {
        resetForm();
      }
      toast.success('Produto excluído');
    }
  };

  const getCategoryById = (id: string) => {
    return categories.find((c) => c.id === id);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-6">
      {/* Header */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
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
            Produtos
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="space-y-6">
            <div>
              <Label htmlFor="name" className="text-base mb-2 block">
                Nome do Produto
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Camiseta, Caneca..."
                className="text-lg h-12"
                autoComplete="off"
              />
            </div>

            <div>
              <Label htmlFor="price" className="text-base mb-2 block">
                Preço (R$)
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="0.00"
                className="text-lg h-12"
                autoComplete="off"
              />
            </div>

            <div>
              <Label htmlFor="category" className="text-base mb-2 block">
                Categoria
              </Label>
              {categories.length === 0 ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                  <p className="text-yellow-800 text-sm">
                    Cadastre categorias primeiro para organizar seus produtos
                  </p>
                  <Button
                    type="button"
                    variant="link"
                    className="text-yellow-900 p-0 h-auto mt-2"
                    onClick={() => navigate('/categorias')}
                  >
                    Ir para Categorias
                  </Button>
                </div>
              ) : (
                <Select value={categoryId} onValueChange={setCategoryId}>
                  <SelectTrigger id="category" className="text-lg h-12">
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id} className="text-lg">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded"
                            style={{ backgroundColor: category.color }}
                          />
                          {category.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                className="flex-1 h-14 text-lg bg-green-600 hover:bg-green-700"
                disabled={categories.length === 0}
              >
                <Plus className="w-5 h-5 mr-2" />
                {editingId ? 'Atualizar' : 'Adicionar'}
              </Button>
              {editingId && (
                <Button
                  type="button"
                  variant="outline"
                  className="h-14 px-6"
                  onClick={resetForm}
                >
                  Cancelar
                </Button>
              )}
            </div>
          </div>
        </form>

        {/* Products List */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-700 px-1">
            Produtos Cadastrados ({products.length})
          </h2>
          
          {products.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center">
              <p className="text-gray-500 text-lg">
                Nenhum produto cadastrado ainda
              </p>
              <p className="text-gray-400 text-sm mt-2">
                Adicione produtos para começar a vender
              </p>
            </div>
          ) : (
            products.map((product) => {
              const category = getCategoryById(product.categoryId);
              return (
                <div
                  key={product.id}
                  className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4"
                >
                  <div
                    className="w-12 h-12 rounded-xl flex-shrink-0"
                    style={{ backgroundColor: category?.color || '#666' }}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {product.name}
                    </h3>
                    <p className="text-green-600 font-bold text-lg">
                      R$ {product.price.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {category?.name || 'Sem categoria'}
                    </p>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(product)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-full"
                      aria-label={`Editar produto ${product.name}`}
                    >
                      <Edit className="w-5 h-5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full"
                      aria-label={`Excluir produto ${product.name}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
