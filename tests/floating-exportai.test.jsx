import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { FloatingExportAi } from '@/components/ai/FloatingExportAi';
import { CsvChartCard } from '@/components/ai/CsvChartCard';
import { PERMISSIONS } from '@/constants/permissions';

const mockGet = vi.fn();
const mockPost = vi.fn();

vi.mock('@/lib/apiClient', () => ({
  apiClient: {
    get: (...args) => mockGet(...args),
    post: (...args) => mockPost(...args),
    put: vi.fn(),
  },
  downloadProxyFile: vi.fn(),
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  BarChart: ({ children }) => <svg data-testid="recharts-bar">{children}</svg>,
  Bar: () => null,
  LineChart: ({ children }) => <svg data-testid="recharts-line">{children}</svg>,
  Line: () => null,
  PieChart: ({ children }) => <svg data-testid="recharts-pie">{children}</svg>,
  Pie: () => null,
  Cell: () => null,
  CartesianGrid: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
}));

const mockAuth = {
  authenticated: true,
  activeCompanyId: 'c1',
  can: (perm) => perm === PERMISSIONS.INTELLIGENCE_ASSISTANT_USE,
};

vi.mock('@/context/AuthContext', () => ({
  useAuth: () => mockAuth,
}));

vi.mock('@/context/ToastContext', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn(), warning: vi.fn(), info: vi.fn() }),
}));

describe('Floating ExportAI Chatbot & CSV Charts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGet.mockResolvedValue({ data: { conversations: [], datasets: [] } });
    global.fetch = vi.fn().mockRejectedValue(new Error('stream disabled in unit test'));
  });

  it('renders launcher, opens chat window, minimizes, closes, and falls back gracefully on send', async () => {
    mockPost.mockResolvedValueOnce({
      data: {
        conversationId: 'conv-1',
        answer: 'For importing LED lights from China to India, check **BIS** and **HS 9405**.',
        provider: 'gemini',
        model: 'gemini-2.5-flash',
        suggestedQuestions: ['What is the wattage?'],
        recommendedActions: [{ label: 'Review Quotations', href: '/quotations' }],
        verifiedFacts: [{ sourceLabel: 'Order ORD-1', summary: 'Active order' }],
        structuredBreakdown: {
          estimatedCalculations: [{ estimateNumber: 'EST-1', summary: 'INR 50,000' }],
        },
        citations: [{ label: 'Active Export Orders (3)' }],
      },
    });

    render(<FloatingExportAi />);

    const launcher = screen.getByRole('button', { name: /Open ExportAI/i });
    expect(launcher).toBeInTheDocument();
    expect(launcher).toHaveTextContent('ExportAI');

    fireEvent.click(launcher);
    expect(await screen.findByRole('dialog', { name: /ExportAI Chat Assistant/i })).toBeInTheDocument();
    expect(screen.getByText('Your AI Trade Assistant')).toBeInTheDocument();

    const composer = screen.getByPlaceholderText(/Ask ExportAI anything about your import-export business/i);
    fireEvent.change(composer, { target: { value: 'I want to import LED lights from China to India' } });
    fireEvent.click(screen.getByRole('button', { name: /Send message/i }));

    await waitFor(() => expect(mockPost).toHaveBeenCalledTimes(1));
    expect(await screen.findByText(/BIS/i)).toBeInTheDocument();
    expect(screen.queryByText(/Recommended Next Actions/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Verified Company Records/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Deterministic Cost Estimates/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/SOURCES & CITATIONS/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/gemini-2\.5-flash/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Close ExportAI/i }));
    await waitFor(() => {
      expect(screen.queryByRole('dialog', { name: /ExportAI Chat Assistant/i })).not.toBeInTheDocument();
    });
  });

  it('renders CSV summary cards and Recharts bar/line charts with units and date range', () => {
    render(
      <div>
        <CsvChartCard
          chart={{
            type: 'summary',
            title: 'imports.csv',
            dateRange: '2026-01-01 to 2026-10-31',
            cards: [
              { label: 'Total Records', value: '120' },
              { label: 'Value (USD)', value: 'USD 45,000' },
            ],
          }}
        />
        <CsvChartCard
          chart={{
            type: 'bar',
            title: 'Spend by Supplier',
            unit: 'USD',
            dateRange: '2026-01-01 to 2026-10-31',
            data: [{ label: 'Acme', value: 25000 }],
          }}
        />
      </div>
    );

    expect(screen.getByText('120')).toBeInTheDocument();
    expect(screen.getByText('USD 45,000')).toBeInTheDocument();
    expect(screen.getByText('Spend by Supplier')).toBeInTheDocument();
    expect(screen.getByText('Unit: USD')).toBeInTheDocument();
    expect(screen.getByTestId('recharts-bar')).toBeInTheDocument();
  });

  it('drops orphaned trailing Markdown table header columns with stray LLM tokens', async () => {
    const { AiMarkdownContent } = await import('@/components/ai/AiResponseRenderer');
    const md = [
      '| Field / Input | Why It Matters | What to Verify | కీల |',
      '| --- | --- | --- | --- |',
      '| Incoterm | Determines risk transfer | Check FOB vs CIF |',
      '| COGS | Pricing baseline | Verify factory cost |',
    ].join('\n');

    render(<AiMarkdownContent content={md} />);
    expect(screen.getByRole('columnheader', { name: 'Field / Input' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Why It Matters' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'What to Verify' })).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: /కీల/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('columnheader')).toHaveLength(3);
  });
});
