import { useState, useEffect } from 'react';
import { getCustomers } from '../api/admin';
import LoadingSpinner from '../components/LoadingSpinner';
import { formatPrice } from '../utils/formatPrice';
import { formatDateShort } from '../utils/formatDate';
import { ChevronDown, ChevronUp } from 'lucide-react';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    getCustomers().then(({ data }) => { setCustomers(data.data.customers || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="font-bebas text-3xl tracking-wider mb-6">Customers</h1>

      <div className="bg-surface rounded-xl border border-border-base overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border-base text-text-muted text-xs uppercase tracking-wider">
              <th className="text-left p-4">Name</th><th className="text-left p-4">Email</th>
              <th className="text-left p-4">Phone</th><th className="text-right p-4">Bookings</th>
              <th className="text-right p-4">Total Spent</th><th className="text-left p-4">Joined</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody>
            {customers.map(c => (
              <tr key={c.customer_id} className="border-b border-border-base hover:bg-surface-2 transition cursor-pointer"
                onClick={() => setExpanded(expanded === c.customer_id ? null : c.customer_id)}>
                <td className="p-4 font-medium">{c.name}</td>
                <td className="p-4 text-text-muted">{c.email}</td>
                <td className="p-4 text-text-muted">{c.phone || '—'}</td>
                <td className="p-4 text-right">{c.total_bookings}</td>
                <td className="p-4 text-right">{formatPrice(c.total_spent)}</td>
                <td className="p-4 text-text-dim text-xs">{formatDateShort(c.created_at)}</td>
                <td className="p-4 text-text-dim">
                  {expanded === c.customer_id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
