import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CsvImportModal } from '@/components/ui/CsvImportModal';

const mockPost = vi.fn();
const mockToastSuccess = vi.fn();
const mockToastError = vi.fn();

vi.mock('@/lib/apiClient', () => ({
  apiClient: {
    post: (...args) => mockPost(...args),
  },
}));

vi.mock('@/context/ToastContext', () => ({
  useToast: () => ({
    success: mockToastSuccess,
    error: mockToastError,
    warning: vi.fn(),
    info: vi.fn(),
  }),
}));

describe('CsvImportModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('previews selected CSV rows, submits multipart upload, and shows imported/error summary', async () => {
    const onImported = vi.fn();
    mockPost.mockResolvedValueOnce({
      data: {
        totalRows: 2,
        importedCount: 1,
        failedCount: 1,
        errors: [{ row: 3, message: 'country: String must contain at least 2 character(s)' }],
      },
    });

    render(
      <CsvImportModal
        open
        onClose={vi.fn()}
        entityLabel="Buyers"
        endpoint="/buyers/import-csv"
        templateFilename="buyers-template.csv"
        requiredColumns={['buyerName', 'country']}
        optionalColumns={['email']}
        sampleRows={[['Acme Imports', 'United States', 'ops@acme.test']]}
        onImported={onImported}
      />
    );

    const fileInput = screen.getByLabelText(/Choose a buyers \.csv file/i);
    const csvContent = 'buyerName,country,email\nAcme Imports,United States,ops@acme.test\nBad Row,,bad@acme.test';
    const file = new File([csvContent], 'buyers.csv', { type: 'text/csv' });
    file.text = vi.fn().mockResolvedValue(csvContent);

    fireEvent.change(fileInput, { target: { files: [file] } });
    expect(await screen.findByText(/Preview \(first 2 of 2 rows\)/i)).toBeInTheDocument();
    expect(screen.getByText('Acme Imports')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Import Buyers/i }));
    await waitFor(() => expect(mockPost).toHaveBeenCalledTimes(1));
    expect(mockPost).toHaveBeenCalledWith(
      '/buyers/import-csv',
      expect.any(FormData),
      expect.objectContaining({ headers: { 'Content-Type': 'multipart/form-data' } })
    );
    expect(await screen.findByText(/Imported: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Skipped \/ Failed: 1/i)).toBeInTheDocument();
    expect(screen.getByText(/Row 3:/i)).toBeInTheDocument();
    expect(onImported).toHaveBeenCalledTimes(1);
  });
});
