import { useEffect, useState, useCallback } from 'react';
import matchService from '../services/match/match.service';
import { Match } from '../services/match/match.type';

export const useMatches = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadMatches = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await matchService.getMatches();

      // Handles response format: { "message": "...", "data": [...] }
      setMatches(response.data || response);
    } catch (err: any) {
      setError(err.message || 'Something went wrong while fetching matches');
      console.error("Fetch matches error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  return {
    matches,
    loading,
    error,
    reload: loadMatches,
  };
};