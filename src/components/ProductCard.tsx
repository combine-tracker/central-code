import React from 'react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onClick }) => {
  const isCustomImage = product.coverImage && (product.coverImage.startsWith('data:') || product.coverImage.startsWith('blob:'));

  return (
    <div
      onClick={() => onClick(product)}
      className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all cursor-pointer group flex flex-col justify-between"
    >
      <div>
        {/* Cover Box: Empty box with label */}
        <div className="aspect-4/3 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800/80 relative flex items-center justify-center p-4">
          {isCustomImage ? (
            <img
              src={product.coverImage}
              alt={product.title}
              className="w-full h-full object-cover rounded-xl"
            />
          ) : (
            <div className="text-center space-y-2">
              <span className="text-3xl block select-none">
                {product.productType === 'Story Book' ? '📖' :
                 product.productType === 'Coloring Book' ? '🎨' :
                 product.productType === 'Learning Book' ? '💡' :
                 product.productType === 'Worksheets' ? '✏️' :
                 product.productType === 'Activity Book' ? '🧩' :
                 product.productType === 'Flashcards' ? '🃏' : '📦'}
              </span>
              <span className="inline-block px-3 py-1 rounded-lg bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs uppercase tracking-wider">
                {product.productType}
              </span>
            </div>
          )}
        </div>

        {/* Details: Title, Product Type, Theme, Series */}
        <div className="p-4 space-y-2">
          <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 leading-snug line-clamp-1">
            {product.title}
          </h3>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-800 text-white font-semibold">
              {product.productType}
            </span>
            {product.theme && (
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-semibold">
                {product.theme}
              </span>
            )}
            {product.series && product.series !== 'None' && (
              <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold">
                {product.series}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
