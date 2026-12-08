
import { useCallback, useEffect, useMemo, useState } from 'react';
import styles from './App.module.css';

import StatCard from './components/StatCard';
import TransactionTable from './components/TransactionTable';

import type {
  Transaction,
  Metrics,
  StatusFilter,
  TransactionChannel,
  SortField,
} from './types';

type SortDirection = 'asc' | 'desc';
type ChannelFilter = 'All' | TransactionChannel;

const API_BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/+$/, '');

const EMPTY_METRICS: Metrics = {
  revenue: 0,
  transactions: 0,
  pending: 0,
  average: 0,
};

function calculateMetrics(data: Transaction[]): Metrics {
  const paidTransactions = data.filter(
    (transaction) => transaction.status === 'Paid'
  );

  const revenue = paidTransactions.reduce(
    (total, transaction) => total + transaction.amount,
    0
  );

  return {
    revenue,
    transactions: data.length,
    pending: data.filter(
      (transaction) => transaction.status === 'Pending'
    ).length,
    average:
      paidTransactions.length > 0
        ? revenue / paidTransactions.length
        : 0,
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value);
}

export default function App() {
  // Dashboard data
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [metrics, setMetrics] = useState<Metrics>(EMPTY_METRICS);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('All');
  const [channel, setChannel] = useState<ChannelFilter>('All');

  // Sorting
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] =
    useState<SortDirection>('desc');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Loading and API state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fixtureMode = !API_BASE;

  // Load dashboard data
  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      if (fixtureMode) {
        const fixtureUrl =
          `${import.meta.env.BASE_URL}transactions.json`;

        const data = await fetchJson<Transaction[]>(fixtureUrl);

        setTransactions(data);
        setMetrics(calculateMetrics(data));
      } else {
        const [transactionData, metricData] = await Promise.all([
          fetchJson<Transaction[]>(
            `${API_BASE}/api/transactions`
          ),
          fetchJson<Metrics>(
            `${API_BASE}/api/metrics`
          ),
        ]);

        setTransactions(transactionData);
        setMetrics(metricData);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, [fixtureMode]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  // Stat card actions
  const handleStatCardClick = (filter: StatusFilter) => {
    setStatus(filter);
    setCurrentPage(1);
  };

  // Search
  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  // Status filter
  const handleStatus = (value: StatusFilter) => {
    setStatus(value);
    setCurrentPage(1);
  };

  // Channel filter
  const handleChannel = (value: ChannelFilter) => {
    setChannel(value);
    setCurrentPage(1);
  };

  // Sorting
  const handleSort = (
    field: SortField,
    direction?: SortDirection
  ) => {
    if (direction) {
      setSortField(field);
      setSortDirection(direction);
    } else if (sortField === field) {
      setSortDirection((previous) =>
        previous === 'asc' ? 'desc' : 'asc'
      );
    } else {
      setSortField(field);
      setSortDirection(field === 'date' ? 'desc' : 'asc');
    }

    setCurrentPage(1);
  };

  // Reset all table filters
  const handleReset = () => {
    setSearch('');
    setStatus('All');
    setChannel('All');
    setSortField('date');
    setSortDirection('desc');
    setCurrentPage(1);
  };

  // Page size
  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  // Apply search, status and channel filters
  const filteredTransactions = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return transactions.filter((transaction) => {
      const matchesSearch =
        !searchValue ||
        transaction.id.toLowerCase().includes(searchValue) ||
        transaction.customer.toLowerCase().includes(searchValue);

      const matchesStatus =
        status === 'All' || transaction.status === status;

      const matchesChannel =
        channel === 'All' || transaction.channel === channel;

      return matchesSearch && matchesStatus && matchesChannel;
    });
  }, [transactions, search, status, channel]);

  // Sort filtered transactions
  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => {
      let comparison = 0;

      if (sortField === 'date') {
        comparison = a.date.localeCompare(b.date);
      } else {
        comparison = a.amount - b.amount;
      }

      return sortDirection === 'asc'
        ? comparison
        : -comparison;
    });
  }, [filteredTransactions, sortField, sortDirection]);

  // Pagination calculations
  const totalRows = sortedTransactions.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalRows / pageSize)
  );

  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedTransactions = useMemo(() => {
    const startIndex = (safeCurrentPage - 1) * pageSize;

    return sortedTransactions.slice(
      startIndex,
      startIndex + pageSize
    );
  }, [sortedTransactions, safeCurrentPage, pageSize]);

  // Keep page valid when data changes
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.brand}>
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              alt="Meridian"
              className={styles.logo}
            />

            <div>
              <h1>Sales Overview</h1>
              <p>Emily Wilson</p>
            </div>
          </div>

          <div className={styles.headerActions}>
            <div className={styles.dataStatus}>
              <span
                className={`${styles.statusDot} ${
                  error
                    ? styles.statusError
                    : styles.statusOnline
                }`}
              />

              <span>
                {error
                  ? 'Connection error'
                  : fixtureMode
                    ? 'Preview data · fixture mode'
                    : 'Live API data'}
              </span>
            </div>

            <button
              type="button"
              className={styles.refreshButton}
              onClick={() => void loadDashboard()}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.intro}>
          <div>
            <h2>Dashboard</h2>
            <p>
              Track your sales performance and transactions.
            </p>
          </div>
        </section>

        {error && (
          <div className={styles.errorMessage} role="alert">
            <span>{error}</span>

            <button
              type="button"
              onClick={() => void loadDashboard()}
            >
              Retry
            </button>
          </div>
        )}

        <section className={styles.stats}>
          <StatCard
            label="Paid revenue"
            value={formatCurrency(metrics.revenue)}
            active={status === 'Paid'}
            description="Filter transactions to paid orders"
            onClick={() => handleStatCardClick('Paid')}
          />

          <StatCard
            label="Transactions"
            value={metrics.transactions.toLocaleString('en-IN')}
            active={status === 'All'}
            description="Show all transactions"
            onClick={() => handleStatCardClick('All')}
          />

          <StatCard
            label="Pending"
            value={metrics.pending.toLocaleString('en-IN')}
            active={status === 'Pending'}
            description="Filter transactions to pending orders"
            onClick={() => handleStatCardClick('Pending')}
          />

          <StatCard
            label="Average paid order"
            value={formatCurrency(metrics.average)}
            active={status === 'Paid'}
            description="Filter transactions to paid orders"
            onClick={() => handleStatCardClick('Paid')}
          />
        </section>

        <section className={styles.transactionsSection}>
          <div className={styles.sectionHeading}>
            <div>
              <h2>Transactions</h2>
              <p>
                {totalRows} matching transactions
                {status !== 'All' ? ` · ${status}` : ''}
                {channel !== 'All' ? ` · ${channel}` : ''}
              </p>
            </div>
          </div>

          <TransactionTable
            rows={paginatedTransactions}
            search={search}
            onSearch={handleSearch}
            status={status}
            onStatus={handleStatus}
            channel={channel}
            onChannel={handleChannel}
            sortField={sortField}
            sortDirection={sortDirection}
            onSort={handleSort}
            onReset={handleReset}
            loading={loading}
            currentPage={safeCurrentPage}
            pageSize={pageSize}
            totalPages={totalPages}
            totalRows={totalRows}
            onPageChange={setCurrentPage}
            onPageSizeChange={handlePageSizeChange}
          />
        </section>
      </main>
    </div>
  );
}
