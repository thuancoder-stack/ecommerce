import React from 'react'

const ShopCategory = ({ filterItem, menuItems = [], selectedCategory = 'All' }) => {
  return (
    <>
      <div className="widget-header">
        <h5 className="widget-title">All Categories</h5>
      </div>
      <div>
        <button
          className={`m-2 ${selectedCategory === 'All' ? 'bg-warning' : ''}`}
          onClick={() => filterItem('All')}
        >
          All
        </button>

        {menuItems.map((Val, id) => (
          <button
            className={`m-2 ${selectedCategory === Val ? 'bg-warning' : ''}`}
            key={id}
            onClick={() => filterItem(Val)}
          >
            {Val}
          </button>
        ))}
      </div>
    </>
  )
}

export default ShopCategory