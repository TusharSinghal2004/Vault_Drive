import React from "react";
import { ChevronRight, Home } from "lucide-react";

export default function BreadcrumbNav({ items, onNavigate }) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <button
        onClick={() => onNavigate(null)}
        className="flex items-center gap-1 text-gray-600 hover:text-blue-600 transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>My Drive</span>
      </button>
      {items.map((item, index) => (
        <React.Fragment key={item.id}>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <button
            onClick={() => onNavigate(item.id)}
            className={`${
              index === items.length - 1
                ? 'text-gray-900 font-medium'
                : 'text-gray-600 hover:text-blue-600'
            } transition-colors`}
          >
            {item.name}
          </button>
        </React.Fragment>
      ))}
    </div>
  );
}