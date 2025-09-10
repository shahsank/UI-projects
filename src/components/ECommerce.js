import React, {
  useState,
  useContext,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import { useCart } from '../context/CartContext';
import { fetchProducts } from '../utils/eCommerce-utils';
import ProductPage from './ProductPage';
import ProductDetails from './ProductDetails';
import CartModal from './CartModal';
import FilterSidebar from './FilterSidebar';
import Toast from './Toast';
import debounce from '../utils/debounce';
import './ECommerce.scss';

const ECommerce = () => {
  const [products, setProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  // const [filteredProducts, setFilteredProducts] = useState([]);
  const [productsLoadingStatus, setProductsLoadingStatus] = useState({
    isLoading: false,
    error: false,
    errorMsg: '',
  });
  const { addToCart, cartItems } = useCart();
  const [productId, setProductId] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState({
    brands: [],
    category: [],
    priceRange: [0, 1000],
  });
  const [filter, setFilter] = useState({
    brands: [],
    category: [],
    priceRange: [0, 1000],
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 5,
    totalPages: 1,
  });
  const [showCart, setShowCart] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success',
  });
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    fetchProducts(setProductsLoadingStatus)
      .then(data => {
        setAllProducts(data);
      })
      .catch(error => {
        setProductsLoadingStatus({
          isLoading: false,
          error: true,
          errorMsg: error.message,
        });
      })
      .finally(() => {
        setProductsLoadingStatus(prev => ({ ...prev, isLoading: false }));
      });
  }, []);

  useEffect(() => {
    const brands = new Set(allProducts.map(product => product.brand));
    const category = new Set(allProducts.map(product => product.category));
    setFilter(prev => ({
      ...prev,
      brands: Array.from(brands),
      category: Array.from(category),
    }));
  }, [allProducts]);

  // Memoized filtered products
  const filteredProducts = useMemo(() => {
    if (
      !debouncedSearchQuery.trim() &&
      selectedFilters.brands.length === 0 &&
      selectedFilters.category.length === 0 &&
      selectedFilters.priceRange[0] === 0 &&
      selectedFilters.priceRange[1] === 1000
    )
      return allProducts;

    const query = debouncedSearchQuery.toLowerCase();
    return allProducts.filter(product => {
      const matchesSearch =
        !debouncedSearchQuery.trim() ||
        product.title
          .toLowerCase()
          .includes(debouncedSearchQuery.toLowerCase()) ||
        product.description
          .toLowerCase()
          .includes(debouncedSearchQuery.toLowerCase());

      const matchesPrice =
        product.price >= selectedFilters.priceRange[0] &&
        product.price <= selectedFilters.priceRange[1];

      const matchesBrand =
        selectedFilters.brands.length === 0 ||
        selectedFilters.brands.includes(product.brand);

      const matchesCategory =
        selectedFilters.category.length === 0 ||
        selectedFilters.category.includes(product.category);

      return matchesSearch && matchesPrice && matchesBrand && matchesCategory;
    });
  }, [allProducts, debouncedSearchQuery, selectedFilters]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearchQuery(searchQuery), 1000);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Update pagination when filtered products change
  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      currentPage: 1, // Reset to first page
      totalPages: Math.ceil(filteredProducts.length / prev.itemsPerPage),
    }));
  }, [filteredProducts]);

  // Update current page products
  useEffect(() => {
    const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
    setProducts(
      filteredProducts.slice(startIndex, startIndex + pagination.itemsPerPage)
    );
    window.scrollTo({
      behavior: 'smooth',
      top: 450,
    });
  }, [filteredProducts, pagination.currentPage, pagination.itemsPerPage]);

  // useEffect(() => {
  //     const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage;
  //     setProducts(filteredProducts.slice(startIndex, startIndex + pagination.itemsPerPage))

  // }, [pagination.currentPage, filteredProducts])

  // Enhanced add to cart with toast
  const handleAddToCart = (product, variant = {}) => {
    addToCart(product, variant);
    setToast({
      show: true,
      message: `${product.title} added to cart!`,
      type: 'success',
    });
  };

  // Get active filter count
  const getActiveFilterCount = () => {
    let count = 0;
    if (selectedFilters.brands.length > 0)
      count += selectedFilters.brands.length;
    if (selectedFilters.category.length > 0)
      count += selectedFilters.category.length;
    if (
      selectedFilters.priceRange[0] !== 0 ||
      selectedFilters.priceRange[1] !== 1000
    )
      count += 1;
    return count;
  };

  return (
    <div className="eCommerce-container">
      <div className="header">
        <h1>Ecommerce</h1>
        <div>
          <input
            className="search-input"
            type="text"
            placeholder="search items"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="cart-icon" onClick={() => setShowCart(!showCart)}>
          🛒 <span className="cart-count">{cartItems.length}</span>
        </div>
      </div>

      <div className="eCommerce-main">
        {/* Mobile Filter Button */}
        {isMobile && (
          <button
            className="mobile-filter-btn"
            onClick={() => setShowFilterModal(true)}
          >
            🔍 Filters
            {getActiveFilterCount() > 0 && (
              <span className="filter-count">{getActiveFilterCount()}</span>
            )}
          </button>
        )}

        <div className="filter-container">
          <aside className="filter-sidebar-ec">
            <FilterSidebar
              filter={filter}
              selectedFilters={selectedFilters}
              setSelectedFilters={setSelectedFilters}
              isMobile={false}
            />
          </aside>
        </div>

        <div className="main">
          {productsLoadingStatus.isLoading ? (
            <div className="loading">Loading...</div>
          ) : products.length === 0 ? (
            <div className="error">No products found</div>
          ) : (
            <>
              <ProductPage
                products={products}
                pagination={pagination}
                setCurrentPage={page =>
                  setPagination(prev => ({ ...prev, currentPage: page }))
                }
                setProductId={setProductId}
                addToCart={handleAddToCart}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal */}
      <FilterSidebar
        filter={filter}
        selectedFilters={selectedFilters}
        setSelectedFilters={setSelectedFilters}
        isMobile={true}
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
      />

      {productId && (
        <ProductDetails
          productId={productId}
          setProductId={setProductId}
          addToCart={handleAddToCart}
        />
      )}
      {showCart && <CartModal onClose={() => setShowCart(false)} />}

      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.show}
        onClose={() => setToast({ ...toast, show: false })}
      />
    </div>
  );
};

export default ECommerce;
