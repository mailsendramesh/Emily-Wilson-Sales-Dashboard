import styles from './StatCard.module.css';

interface StatCardProps {
  label: string;
  value: string;
  active: boolean;
  onClick: () => void;
  description: string;
}

export default function StatCard({ label, value, active, onClick, description }: StatCardProps) {
  return (
    <button
      type="button"
      className={`${styles.card} ${active ? styles.active : ''}`}
      onClick={onClick}
      aria-pressed={active}
      aria-label={`${label}: ${value}. ${description}`}
    >
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value}</strong>
    </button>
  );
}
