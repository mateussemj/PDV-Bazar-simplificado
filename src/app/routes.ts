import { createBrowserRouter } from 'react-router';
import HomePage from './pages/Home';
import PDVPage from './pages/PDV';
import ProductsPage from './pages/Products';
import CategoriesPage from './pages/Categories';
import ReportsPage from './pages/Reports';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: HomePage,
  },
  {
    path: '/pdv',
    Component: PDVPage,
  },
  {
    path: '/produtos',
    Component: ProductsPage,
  },
  {
    path: '/categorias',
    Component: CategoriesPage,
  },
  {
    path: '/relatorios',
    Component: ReportsPage,
  },
]);
