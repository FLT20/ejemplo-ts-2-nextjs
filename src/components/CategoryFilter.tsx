import { categories } from '../data/products';

interface CategoryFilterProps {
  selected: string;
  onSelect: (category: string) => void;
}

const categoryIcons: Record<string, string> = {
  'Electrónica': '💻',
  'Electrodomésticos': '🏠',
  'Ropa': '👗',
  'Juguetes': '🧸',
  'Calzado': '👟',
};

export default function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  return (
    <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
      {categories.map((cat) => {
        const isActive = selected === cat;
        const icon = categoryIcons[cat];
        return (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={`
              px-4 py-2.5 rounded-xl font-medium text-sm transition-all duration-300
              ${isActive
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 scale-105'
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200 hover:border-blue-300 hover:text-blue-600'
              }
            `}
          >
            <span className="flex items-center gap-1.5">
              {icon && <span className="text-base">{icon}</span>}
              {cat}
            </span>
          </button>
        );
      })}
    </div>
  );
}
