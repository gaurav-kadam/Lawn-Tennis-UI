import { useCallback, useEffect, useState } from 'react';
import officialService from '../services/official/official.service';
import { Official } from '../services/official/official.type';

type FilterStatus = 'all' | 'active' | 'inactive';

export const useOfficials = (page: number, pageSize: number, status: FilterStatus) => {
  const [officials, setOfficials] = useState<Official[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadOfficials = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params: Record<string, any> = { page, page_size: pageSize };
      if (status === 'active') params.is_active = true;
      if (status === 'inactive') params.is_active = false;

      const response = await officialService.getOfficials(params);

      const items = response?.data?.items ?? response?.data ?? response ?? [];
      const count = response?.total ?? response?.data?.total ?? (Array.isArray(items) ? items.length : 0);

      setOfficials(Array.isArray(items) ? items : []);
      setTotal(count);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch officials');
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, status]);

  useEffect(() => {
    loadOfficials();
  }, [loadOfficials]);

  return { officials, total, loading, error, reload: loadOfficials };
};
