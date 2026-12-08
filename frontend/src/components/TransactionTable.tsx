
import styles from './TransactionTable.module.css';
import type {
  Transaction,
  TransactionChannel,
} from '../types';

type StatusFilter = 'All' | Transaction['status'];
type ChannelFilter = 'All' | TransactionChannel;
type SortField = 'date' | 'amount';
type SortDirection = 'asc' | 'desc';

interface Props {
  rows: Transaction[];
  search: string;
  onSearch: (value: string) => void;
  status: StatusFilter;
  onStatus: (value: StatusFilter) => void;
  channel: ChannelFilter;
  onChannel: (value: ChannelFilter) => void;
  sortField: SortField;
  sortDirection: SortDirection;
  onSort: (field: SortField, direction?: SortDirection) => void;
  onReset: () => void;
  loading: boolean;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalRows: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

const money = (amount: number) =>
  `₹${amount.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date: string) => {
  const parsedDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function TransactionTable({
  rows,
  search,
  onSearch,
  status,
  onStatus,
  channel,
  onChannel,
  sortField,
  sortDirection,
  onSort,
  onReset,
  loading,
  currentPage,
  pageSize,
  totalPages,
  totalRows,
  onPageChange,
  onPageSizeChange,
}: Props) {
  const startRow =
    totalRows === 0 ? 0 : (currentPage - 1) * pageSize + 1;

  const endRow = Math.min(currentPage * pageSize, totalRows);

  const sortOptions = [
    { value: 'date-desc', label: 'Date: Newest first' },
    { value: 'date-asc', label: 'Date: Oldest first' },
    { value: 'amount-desc', label: 'Amount: Highest first' },
    { value: 'amount-asc', label: 'Amount: Lowest first' },
  ];

  return (
    <section
      className={styles.panel}
      aria-labelledby="transactions-heading"
    >
      <h2 id="transactions-heading"></h2>

      <div className={styles.filters}>
        <label
          className={styles.srOnly}
          htmlFor="transaction-search"
        >
          Search transaction ID or customer
        </label>

        <input
          id="transaction-search"
          type="search"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search ID or customer"
        />

        <label className={styles.srOnly} htmlFor="status-filter">
          Filter by status
        </label>

        <select
          id="status-filter"
          value={status}
          onChange={(event) =>
            onStatus(event.target.value as StatusFilter)
          }
        >
          <option value="All">All statuses</option>
          <option value="Paid">Paid</option>
          <option value="Pending">Pending</option>
          <option value="Refunded">Refunded</option>
        </select>

        <label className={styles.srOnly} htmlFor="channel-filter">
          Filter by channel
        </label>

        <select
          id="channel-filter"
          value={channel}
          onChange={(event) =>
            onChannel(event.target.value as ChannelFilter)
          }
        >
          <option value="All">All channels</option>
          <option value="Online">Online</option>
          <option value="Retail">Retail</option>
          <option value="Partner">Partner</option>
        </select>

        <label className={styles.srOnly} htmlFor="mobile-sort">
          Sort transactions
        </label>

        <select
          id="mobile-sort"
          className={styles.mobileSort}
          value={`${sortField}-${sortDirection}`}
          onChange={(event) => {
            const [field, direction] = event.target.value.split('-') as [
              SortField,
              SortDirection,
            ];

            onSort(field, direction);
          }}
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button type="button" onClick={onReset}>
          Reset
        </button>
      </div>

      {loading ? (
        <p className={styles.message} role="status">
          Loading transactions…
        </p>
      ) : rows.length === 0 ? (
        <div className={styles.message} role="status">
          <p>No transactions found.</p>
          <button type="button" onClick={onReset}>
            Reset filters
          </button>
        </div>
      ) : (
        <>
          <div className={styles.desktopTable}>
            <table>
              <thead>
                <tr>
                  <th scope="col">ID</th>

                  <th scope="col">
                    <button
                      type="button"
                      onClick={() => onSort('date')}
                      aria-label={`Sort by date, currently ${sortDirection === 'desc' && sortField === 'date' ? 'descending' : 'ascending'}`}
                    >
                      Date{' '}
                      {sortField === 'date'
                        ? sortDirection === 'desc'
                          ? '↓'
                          : '↑'
                        : '↕'}
                    </button>
                  </th>

                  <th scope="col">Customer</th>

                  <th scope="col">
                    <button
                      type="button"
                      onClick={() => onSort('amount')}
                      aria-label={`Sort by amount, currently ${sortDirection === 'desc' && sortField === 'amount' ? 'descending' : 'ascending'}`}
                    >
                      Amount{' '}
                      {sortField === 'amount'
                        ? sortDirection === 'desc'
                          ? '↓'
                          : '↑'
                        : '↕'}
                    </button>
                  </th>

                  <th scope="col">Status</th>
                  <th scope="col">Channel</th>
                </tr>
              </thead>

              <tbody>
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{formatDate(row.date)}</td>
                    <td>{row.customer}</td>
                    <td>{money(row.amount)}</td>

                    <td>
                      <span
                        className={`${styles.status} ${
                          styles[row.status.toLowerCase()]
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>

                    <td>{row.channel}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className={styles.mobileRows}>
            {rows.map((row) => (
              <article className={styles.mobileRow} key={row.id}>
                <strong>{row.id}</strong>
                <span>Customer: {row.customer}</span>
                <span>Date: {formatDate(row.date)}</span>
                <span>Amount: {money(row.amount)}</span>
                <span>Status: {row.status}</span>
                <span>Channel: {row.channel}</span>
              </article>
            ))}
          </div>
        </>
      )}

      {!loading && totalRows > 0 && (
        <div className={styles.pagination}>
          <label>
            Rows per page

            <select
              value={pageSize}
              onChange={(event) =>
                onPageSizeChange(Number(event.target.value))
              }
              aria-label="Rows per page"
            >
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </label>

          <span className={styles.paginationInfo}>
            Showing {startRow}–{endRow} of {totalRows}
          </span>

          <div className={styles.paginationButtons}>
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
            >
              Previous
            </button>

            <span aria-live="polite">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}

      <span className={styles.srOnly} aria-live="polite">
        {totalRows} matching transactions. Showing {startRow} to{' '}
        {endRow}.
      </span>
    </section>
  );
}
