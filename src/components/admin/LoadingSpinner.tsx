import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSpinner } from '@fortawesome/free-solid-svg-icons';

export default function LoadingSpinner() {
  return (
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      padding: '3rem 0', color: '#86868b', fontSize: '0.9rem', gap: '0.5rem',
    }}>
      <FontAwesomeIcon icon={faSpinner} spin />
      Loading...
    </div>
  );
}
