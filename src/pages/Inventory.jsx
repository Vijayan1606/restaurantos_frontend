import GenericCrud from '../components/GenericCrud.jsx';

export default function Inventory() {
  return (
    <div className="space-y-6">
      <GenericCrud title="Product Categories" endpoint="product-categories" fields={[{ key: 'name', label: 'Name' }]} />
      <GenericCrud
        title="Products"
        endpoint="products"
        fields={[
          { key: 'name', label: 'Name' },
          { key: 'sku', label: 'SKU' },
          { key: 'category_id', label: 'Category ID', type: 'number' },
          { key: 'unit', label: 'Unit' },
          { key: 'unit_cost', label: 'Unit Cost', type: 'number' },
        ]}
      />
      <GenericCrud
        title="Warehouses / Stores"
        endpoint="warehouses"
        fields={[{ key: 'name', label: 'Name' }, { key: 'location', label: 'Location' }]}
      />
      <GenericCrud
        title="Ingredients"
        endpoint="ingredients"
        fields={[
          { key: 'name', label: 'Name' },
          { key: 'unit', label: 'Unit' },
          { key: 'current_stock', label: 'Current Stock', type: 'number' },
          { key: 'reorder_level', label: 'Reorder Level', type: 'number' },
          { key: 'unit_cost', label: 'Unit Cost', type: 'number' },
        ]}
      />
      <GenericCrud
        title="Stock Movements (In/Out)"
        endpoint="stock-movements"
        fields={[
          { key: 'product_id', label: 'Product ID', type: 'number' },
          { key: 'warehouse_id', label: 'Warehouse ID', type: 'number' },
          { key: 'movement_type', label: 'IN / OUT' },
          { key: 'quantity', label: 'Quantity', type: 'number' },
          { key: 'reference', label: 'Reference' },
        ]}
      />
    </div>
  );
}
