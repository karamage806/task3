import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../utils/api';
import ServiceCard from '../../components/ui/ServiceCard';
import { Input, Select } from '../../components/ui/FormField';
import './Services.css';

const CATEGORIES = ['','Gardening','Tutoring','Cooking','Repairs','Pet care','Cleaning','Fitness','Music'];

export default function ServicesPage() {
  const [params, setParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState(params.get('search') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const fetch = async (p = 1) => {
    setLoading(true);
    try {
      const q = new URLSearchParams({ page: p, limit: 12 });
      if (search) q.set('search', search);
      if (category) q.set('category', category);
      if (minPrice) q.set('min_price', minPrice);
      if (maxPrice) q.set('max_price', maxPrice);
      const { data } = await api.get(`/services?${q}`);
      setServices(data.data); setTotal(data.total); setPages(data.pages); setPage(p);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(1); }, [category]);

  const handleSearch = (e) => { e.preventDefault(); fetch(1); };

  return (
    <div className="services-page">
      <div className="container">
        <div className="services-header">
          <h1>Browse services</h1>
          <p>{total} service{total !== 1 ? 's' : ''} available in your community</p>
        </div>

        <form className="services-filters" onSubmit={handleSearch}>
          <Input placeholder="Search services…" value={search} onChange={e => setSearch(e.target.value)} className="filters__search" />
          <Select value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All categories'}</option>)}
          </Select>
          <Input type="number" placeholder="Min $" value={minPrice} onChange={e => setMinPrice(e.target.value)} style={{ width: 90 }} />
          <Input type="number" placeholder="Max $" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} style={{ width: 90 }} />
          <button type="submit" className="btn btn--primary btn--md">Search</button>
        </form>

        {loading ? (
          <div className="services-loading">Loading…</div>
        ) : services.length === 0 ? (
          <div className="services-empty">
            <p>No services found. Try a different search or category.</p>
          </div>
        ) : (
          <>
            <div className="services-grid">
              {services.map(s => <ServiceCard key={s.id} service={s} />)}
            </div>
            {pages > 1 && (
              <div className="pagination">
                {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                  <button key={p} className={`page-btn ${p === page ? 'page-btn--active' : ''}`} onClick={() => fetch(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
