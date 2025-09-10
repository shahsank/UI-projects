import React, { useState, useEffect } from 'react';
import './FilterSidebar.css';

const FilterSidebar = ({
  filter,
  selectedFilters,
  setSelectedFilters,
  isMobile = false,
  isOpen = false,
  onClose = null,
}) => {
  const [isFiltering, setIsFiltering] = useState(false);

  // Add loading state when filters change
  useEffect(() => {
    setIsFiltering(true);
    const timer = setTimeout(() => setIsFiltering(false), 500);
    return () => clearTimeout(timer);
  }, [selectedFilters]);

  const handleFilterChange = newFilters => {
    setIsFiltering(true);
    setSelectedFilters(newFilters);
  };

  const clearAllFilters = () => {
    handleFilterChange({
      brands: [],
      category: [],
      priceRange: [0, 1000],
    });
  };

  const filterContent = (
    <div className="filter-sidebar">
      <div className="filter-header">
        <h3>Filters</h3>
        {isMobile && (
          <button className="close-filter-btn" onClick={onClose}>
            ×
          </button>
        )}
      </div>

      {isFiltering && <div className="filter-loading">Applying filters...</div>}

      <div className="filter-group-ec">
        {(selectedFilters.brands.length > 0 ||
          selectedFilters.category.length > 0 ||
          selectedFilters.priceRange[0] !== 0 ||
          selectedFilters.priceRange[1] !== 1000) && (
          <button className="clear-filters-btn" onClick={clearAllFilters}>
            Clear All Filters
          </button>
        )}

        <div className="filter-group-ec-item">
          <div className="filter-label">Brands:</div>
          {filter.brands.map(brand => (
            <div key={brand}>
              <label>
                <input
                  type="checkbox"
                  value={brand}
                  checked={selectedFilters.brands.includes(brand)}
                  onChange={e => {
                    const newFilters = {
                      ...selectedFilters,
                      brands: e.target.checked
                        ? [...selectedFilters.brands, e.target.value]
                        : selectedFilters.brands.filter(
                            b => b !== e.target.value
                          ),
                    };
                    handleFilterChange(newFilters);
                  }}
                />
                {brand}
              </label>
            </div>
          ))}
        </div>

        <div className="filter-group-ec-item">
          <div className="filter-label">Category:</div>
          {filter.category.map(category => (
            <div key={category}>
              <label>
                <input
                  type="checkbox"
                  value={category}
                  checked={selectedFilters.category.includes(category)}
                  onChange={e => {
                    const newFilters = {
                      ...selectedFilters,
                      category: e.target.checked
                        ? [...selectedFilters.category, e.target.value]
                        : selectedFilters.category.filter(
                            c => c !== e.target.value
                          ),
                    };
                    handleFilterChange(newFilters);
                  }}
                />
                {category}
              </label>
            </div>
          ))}
        </div>

        <div className="filter-group-ec-item">
          <div className="filter-label">Price Range:</div>
          <div className="price-range-container">
            <input
              type="range"
              min={0}
              max={1000}
              value={selectedFilters.priceRange[1]}
              onChange={e => {
                const maxValue = parseInt(e.target.value);
                const minValue = selectedFilters.priceRange[0];
                if (minValue <= maxValue) {
                  handleFilterChange({
                    ...selectedFilters,
                    priceRange: [minValue, maxValue],
                  });
                }
              }}
            />
            <div className="price-range-display">
              <span>${selectedFilters.priceRange[0]}</span>
              <span>${selectedFilters.priceRange[1]}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <>
        {isOpen && (
          <div className="filter-modal-overlay" onClick={onClose}>
            <div className="filter-modal" onClick={e => e.stopPropagation()}>
              {filterContent}
            </div>
          </div>
        )}
      </>
    );
  }

  return filterContent;
};

export default FilterSidebar;
