import { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';
import { getCategories, addCategory, deleteCategory } from '../utils/storage';
import { Category } from '../types';

const PRESET_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#f59e0b', // amber
  '#eab308', // yellow
  '#84cc16', // lime
  '#22c55e', // green
  '#10b981', // emerald
  '#14b8a6', // teal
  '#06b6d4', // cyan
  '#0ea5e9', // sky
  '#3b82f6', // blue
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#a855f7', // purple
  '#d946ef', // fuchsia
  '#ec4899', // pink
];

export default function CategoriesPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    setCategories(getCategories());
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Digite um nome para a categoria');
      return;
    }

    const newCategory: Category = {
      id: editingId || Date.now().toString(),
      name: name.trim(),
      color: selectedColor,
    };

    addCategory(newCategory);
    setCategories(getCategories());
    setName('');
    setSelectedColor(PRESET_COLORS[0]);
    setEditingId(null);
    toast.success('Categoria salva com sucesso!');
  };

  const handleDelete = (id: string) => {
    if (confirm('Deseja realmente excluir esta categoria?')) {
      deleteCategory(id);
      setCategories(getCategories());
      toast.success('Categoria excluída');
    }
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
            Categorias
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 mt-6">
        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <div className="space-y-6">
            <div>
              <Label htmlFor="name" className="text-base mb-2 block">
                Nome da Categoria
              </Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Roupas, Acessórios..."
                className="text-lg h-12"
                autoComplete="off"
              />
            </div>

            <div>
              <Label className="text-base mb-3 block">
                Cor de Identificação
              </Label>
              <div className="grid grid-cols-8 gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    className={`w-full aspect-square rounded-xl transition-all ${
                      selectedColor === color
                        ? 'ring-4 ring-gray-900 ring-offset-2 scale-110'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`Selecionar cor ${color}`}
                  />
                ))}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-14 text-lg bg-purple-600 hover:bg-purple-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Adicionar Categoria
            </Button>
          </div>
        </form>

        {/* Categories List */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-700 px-1">
            Categorias Cadastradas ({categories.length})
          </h2>
          
          {categories.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center">
              <p className="text-gray-500 text-lg">
                Nenhuma categoria cadastrada ainda
              </p>
              <p className="text-gray-400 text-sm mt-2">
                Adicione categorias para organizar seus produtos
              </p>
            </div>
          ) : (
            categories.map((category) => (
              <div
                key={category.id}
                className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-4"
              >
                <div
                  className="w-12 h-12 rounded-xl flex-shrink-0"
                  style={{ backgroundColor: category.color }}
                  aria-hidden="true"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {category.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {category.color}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(category.id)}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-full flex-shrink-0"
                  aria-label={`Excluir categoria ${category.name}`}
                >
                  <Trash2 className="w-5 h-5" />
                </Button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
