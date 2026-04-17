import React from 'react'

const ShopCategory = ({ filterItem, menuItems = [], selectedCategory = 'Tất cả' }) => {
  return (
    <>
      <div className="widget-header">
        <h5 className="widget-title">Danh mục sản phẩm</h5>
      </div>
      <div>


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