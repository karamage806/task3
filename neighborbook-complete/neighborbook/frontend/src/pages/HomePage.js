import { Link } from 'react-router-dom';
import './HomePage.css';

const CATEGORIES = ['Gardening','Tutoring','Cooking','Repairs','Pet care','Cleaning','Fitness','Music'];

export default function HomePage() {
  return (
    <div className="home">
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__text">
            <p className="hero__eyebrow">Your neighbourhood, connected</p>
            <h1 className="hero__title">Find & book local services from neighbours you trust</h1>
            <p className="hero__sub">From tutoring to gardening — skilled people in your area are ready to help.</p>
            <div className="hero__cta">
              <Link to="/services" className="btn btn--primary btn--lg">Browse services</Link>
              <Link to="/register" className="btn btn--ghost btn--lg">Offer a service</Link>
            </div>
          </div>
          <div className="hero__graphic">
            <div className="hero__blob">
              <span>🏡</span>
            </div>
          </div>
        </div>
      </section>

      <section className="categories section">
        <div className="container">
          <h2 className="section__title">Browse by category</h2>
          <div className="categories__grid">
            {CATEGORIES.map(cat => (
              <Link key={cat} to={`/services?category=${cat}`} className="category-pill">
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="how section">
        <div className="container">
          <h2 className="section__title">How it works</h2>
          <div className="how__grid">
            {[
              { icon: '🔍', title: 'Browse listings', desc: 'Find services offered by neighbours in your area.' },
              { icon: '📅', title: 'Book a time slot', desc: 'Pick a date and time that works for both of you.' },
              { icon: '⭐', title: 'Leave a review', desc: 'Help others by sharing your experience afterwards.' },
            ].map(step => (
              <div key={step.title} className="how__card">
                <div className="how__icon">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-band section">
        <div className="container cta-band__inner">
          <div>
            <h2>Ready to offer your skills?</h2>
            <p>Create a provider account and list your first service in minutes.</p>
          </div>
          <Link to="/register" className="btn btn--primary btn--lg">Get started free</Link>
        </div>
      </section>
    </div>
  );
}
