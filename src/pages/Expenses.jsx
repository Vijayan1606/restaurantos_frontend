import GenericCrud from '../components/GenericCrud.jsx';

export default function Expenses() {
  return (
    <div className="space-y-6">
      <GenericCrud title="Expense Categories" endpoint="expense-categories" fields={[{ key: 'name', label: 'Name' }]} />
      <GenericCrud
        title="Expense Records"
        endpoint="expenses"
        fields={[
          { key: 'category_id', label: 'Category ID', type: 'number' },
          { key: 'description', label: 'Description' },
          { key: 'amount', label: 'Amount', type: 'number' },
          { key: 'expense_date', label: 'Date', type: 'date' },
          { key: 'payment_method', label: 'Payment Method' },
        ]}
      />
    </div>
  );
}
