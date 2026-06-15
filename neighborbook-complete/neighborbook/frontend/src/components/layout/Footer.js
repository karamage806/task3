export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid var(--border)', padding: '1.5rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '.85rem' }}>
      <div className="container">
        © {new Date().getFullYear()} NeighborBook — connecting your community
      </div>
    </footer>
  );
}
