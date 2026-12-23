import styles from './Pagination.module.css';

interface Props {
  usersPerPage: number;
  totalUsers: number;
  getPage: (pageNumber: number) => void;
  isActive: boolean;
  currentPage: number;
}

export default function Pages({ usersPerPage, totalUsers, getPage, isActive, currentPage }: Props) {
  const pageNumbers: number[] = [];

  for (let i = 1; i <= Math.ceil(totalUsers / usersPerPage); i++) {
    pageNumbers.push(i);
  }

  return (
    <nav className={styles.pageNumbers} aria-label="Pages">
      <ul className={styles.pageNums}>
        {pageNumbers.map((pageNumber) => {
          const current = currentPage === pageNumber && isActive;
          return (
            <li key={pageNumber} className={current ? `${styles.pageNum} ${styles.active}` : styles.pageNum}>
              {/* A real button, so the page numbers can be reached with Tab
                  and used with Enter or Space. Its ::before stretches over
                  the whole <li>, which keeps the full box clickable. */}
              <button
                type="button"
                aria-label={`Page ${pageNumber}`}
                aria-current={current ? 'page' : undefined}
                onClick={() => getPage(pageNumber)}
              >
                {pageNumber}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
