
export type TransactionStatus = 'Paid' | 'Pending' | 'Refunded';

export type TransactionChannel = 'Online' | 'Retail' | 'Partner';

export type SortField = 'date' | 'amount';

export type SortDirection = 'asc' | 'desc';

export interface Transaction {
  id: string;
  date: string;
  customer: string;
  amount: number;
  status: TransactionStatus;
  channel: TransactionChannel;
}

export interface Metrics {
  revenue: number;
  transactions: number;
  pending: number;
  average: number;
}

export type StatusFilter = 'All' | TransactionStatus;

export type ChannelFilter = 'All' | TransactionChannel;
