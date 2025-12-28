import styles from './loadingComponent.module.css';

export default function LoadingComponent() {
    return (
        <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Carregando...</p>
        </div>
    );
} 