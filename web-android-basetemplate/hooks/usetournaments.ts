import { useCallback, useEffect, useState } from 'react';
import tournamentService from '../services/tournament/tournamment.service';
import { Tournament } from '../services/tournament/tournament.type';

type FilterStatus = 'all' | 'active' | 'inactive';

export const useTournaments = (
  page: number,
  pageSize: number,
  status: FilterStatus
) => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadTournaments = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const params: Record<string, any> = {
        page,
        page_size: pageSize,
      };

      if (status === 'active') {
        params.is_active = true;
      }

      if (status === 'inactive') {
        params.is_active = false;
      }

      const response =
        await tournamentService.getTournaments(params);

      console.log('TOURNAMENT API RESPONSE:', response);

      const items =
        response?.data?.items ??
        response?.items ??
        (Array.isArray(response?.data)
          ? response.data
          : null) ??
        (Array.isArray(response)
          ? response
          : []);

      const count =
        response?.data?.total ??
        response?.total ??
        (Array.isArray(items)
          ? items.length
          : 0);

      setTournaments(
        Array.isArray(items)
          ? items
          : []
      );

      setTotal(
        typeof count === 'number'
          ? count
          : 0
      );

    } catch (err: any) {
      console.log(
        'Fetch tournaments error:',
        err
      );

      setTournaments([]);
      setTotal(0);

      setError(
        err?.message ||
        'Something went wrong while fetching tournaments'
      );
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, status]);

  useEffect(() => {
    loadTournaments();
  }, [loadTournaments]);

  return {
    tournaments,
    total,
    loading,
    error,
    reload: loadTournaments,
  };
};