import GenericCrud from '../components/GenericCrud.jsx';

export default function Suppliers() {
  return (
    <GenericCrud
      title="Supplier Management"
      endpoint="suppliers"
      fields={[
        { key: 'name', label: 'Name' },
        { key: 'contact_person', label: 'Contact Person' },
        { key: 'phone', label: 'Phone' },
        { key: 'email', label: 'Email' },
      ]}
    />
  );
}
