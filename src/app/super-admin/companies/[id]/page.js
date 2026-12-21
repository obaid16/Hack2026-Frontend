'use client';

import CompanyInspectClient from '@/components/super-admin/CompanyInspectClient';

export default function SuperAdminCompanyDetailPage({ params }) {
  return <CompanyInspectClient companyId={params.id} />;
}
