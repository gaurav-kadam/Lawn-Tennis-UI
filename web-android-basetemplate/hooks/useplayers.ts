import { useCallback, useEffect, useState } from 'react';
import playerService from '../services/player/Player.services';

export const usePlayers = (page?: number, pageSize?: number) => {
  const [players, setPlayers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadPlayers = useCallback(async () => {
    try {
      setLoading(true);

      const params: Record<string, any> = {};
      if (page !== undefined) params.page = page;
      if (pageSize !== undefined) params.page_size = pageSize;

      const response = await playerService.getPlayers(Object.keys(params).length ? params : undefined);

      const items = response?.data?.items ?? response?.data ?? response ?? [];
      const count = response?.total ?? response?.data?.total ?? (Array.isArray(items) ? items.length : 0);

      setPlayers(Array.isArray(items) ? items : []);
      setTotal(count);
    } catch (err) {
      console.log('Fetch players error:', err);
      setPlayers([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    loadPlayers();
  }, [loadPlayers]);

  return { players, total, loading, reload: loadPlayers };
};
