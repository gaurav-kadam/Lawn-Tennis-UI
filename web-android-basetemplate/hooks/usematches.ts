import { useCallback, useEffect, useState } from 'react';
import matchService from '../services/match/match.service';
import { Match } from '../services/match/match.type';

export type MatchCompletionFilter = 'all' | 'completed' | 'pending';

export const useMatches = (
  page?: number,
  pageSize?: number,
  completionFilter?: MatchCompletionFilter
) => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadMatches = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params: Record<string, any> = {};
      if (page !== undefined) params.page = page;
      if (pageSize !== undefined) params.page_size = pageSize;
      if (completionFilter === 'completed') params.is_completed = true;
      if (completionFilter === 'pending') params.is_completed = false;

      const response = await matchService.getMatches(Object.keys(params).length ? params : undefined);

      const items = response?.data?.items ?? response?.data ?? response ?? [];
      const count = response?.total ?? response?.data?.total ?? (Array.isArray(items) ? items.length : 0);

      setMatches(Array.isArray(items) ? items : []);
      setTotal(count);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while fetching matches');
      console.error('Fetch matches error:', err);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, completionFilter]);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  return { matches, total, loading, error, reload: loadMatches };
};
