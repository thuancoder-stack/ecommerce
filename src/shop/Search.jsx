// ...existing code...
import React from 'react';
import { Link } from 'react-router-dom';

import { formatVND } from '../utils/currency';

const Search = ({ products = [], GridList }) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const normalized = searchTerm.trim().toLowerCase();
  const filteredProducts = normalized
    ? products.filter(p => (p.name || '').toLowerCase().includes(normalized))
    : [];

  const handleSubmit = (e) => e.preventDefault();

  return (
    <div className='widget widget-search'>
      <form className='search-wrapper mb-3' onSubmit={handleSubmit}>
        <input
          type='text'
          name='search'
          id='search'
          placeholder='Tìm kiếm...'
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button type='submit'><i className='icofont-search-2'></i></button>
      </form>

      <div>
        {normalized ? (
          filteredProducts.length ? (
            filteredProducts.map(product => (
              <Link
                key={product.id}
                to={`/shop/${product.id}`}
                className='d-block text-decoration-none text-dark'
              >
                <div className='d-flex gap-3 p-2 align-items-center'>
                  <div className='pro-thumb flex-shrink-0' style={{ width: 70 }}>
                    <img
                      src={product.image || product.img || '/src/assets/images/default.png'}
                      alt={product.name || 'product'}
                      width={70}
                    />
                  </div>
                  <div>
                    <div className='fw-semibold'>{product.name}</div>
                    {product.price !== undefined && <div className='text-muted small'>{formatVND(Number(product.price))}</div>}
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className='p-2 text-muted'>Không tìm thấy kết quả</div>
          )
        ) : null}
      </div>
    </div>
  );
};

export default Search;
// ...existing code..