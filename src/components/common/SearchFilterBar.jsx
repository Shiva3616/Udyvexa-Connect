import { Search } from 'lucide-react';

export function SearchFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filterOptions,
  filterValue,
  onFilterChange,
  filterLabel = 'Filter',
  sortOptions,
  sortValue,
  onSortChange,
  className = '',
  children,
}) {
  return (
    <div className={`search-filter-bar ${className}`.trim()}>
      <div className="search-input-box">
        <Search aria-hidden="true" />
        <input
          type="search"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
        />
      </div>

      {filterOptions && (
        <select
          className="toolbar-select"
          value={filterValue}
          onChange={(e) => onFilterChange(e.target.value)}
          aria-label={filterLabel}
        >
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {sortOptions && (
        <select
          className="toolbar-select"
          value={sortValue}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort by"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {children && <div className="toolbar-actions-group">{children}</div>}
    </div>
  );
}
