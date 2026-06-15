import { Link } from 'react-router-dom';
import './ServiceCard.css';

export default function ServiceCard({ service }) {
  const { id, title, category, price, duration_minutes, provider_name, provider_avatar, avg_rating, review_count, image } = service;
  const stars = '★'.repeat(Math.round(avg_rating)) + '☆'.repeat(5 - Math.round(avg_rating));

  return (
    <Link to={`/services/${id}`} className="service-card">
      <div className="service-card__img">
        {image ? <img src={`${process.env.REACT_APP_API_URL?.replace('/api','')}${image}`} alt={title} /> : <div className="service-card__placeholder">{category[0]}</div>}
      </div>
      <div className="service-card__body">
        <span className="service-card__cat">{category}</span>
        <h3 className="service-card__title">{title}</h3>
        <div className="service-card__meta">
          <span className="service-card__rating">{stars} <small>({review_count})</small></span>
        </div>
        <div className="service-card__footer">
          <div className="service-card__provider">
            <div className="avatar avatar--sm">{provider_avatar ? <img src={`${process.env.REACT_APP_API_URL?.replace('/api','')}${provider_avatar}`} alt={provider_name} /> : provider_name?.[0]}</div>
            <span>{provider_name}</span>
          </div>
          <span className="service-card__price">${price}<small>/{duration_minutes}min</small></span>
        </div>
      </div>
    </Link>
  );
}
