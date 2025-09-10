import { useMemo } from 'react';

export const useFilterSortData = (
  originalData,
  { searchQuery = '', filter = {}, sortConfig = null }
) => {
  return useMemo(() => {
    if (!Array.isArray(originalData) || !originalData.length)
      return originalData;
    let data = [...originalData];

    if (searchQuery) {
      console.log('searchQuery', searchQuery);
      data = data.filter(item => {
        return Object.values(item).some(value =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        );
      });
    }

    console.log('filter', filter);

    for (let [key, value] of Object.entries(filter)) {
      if (value) {
        data = data.filter(item => {
          return item[key] === value;
        });
      }
    }

    console.log(sortConfig, 'sortConfig');

    if (sortConfig && sortConfig.key) {
      data.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (typeof aValue === 'string') {
          return sortConfig.direction === 'asc'
            ? aValue.localeCompare(bValue)
            : bValue.localeCompare(aValue);
        } else {
          return sortConfig.direction === 'asc'
            ? aValue - bValue
            : bValue - aValue;
        }
      });
    }

    return data;
  }, [originalData, filter, searchQuery, sortConfig]);
};
