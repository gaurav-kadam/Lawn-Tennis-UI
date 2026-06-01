import { useEffect, useState, useCallback } from 'react';
import teamService from '../services/team/team.service';
import { Team } from '../services/team/team.type';

export const useTeams = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);

  const loadTeams = useCallback(async () => {
    try {
      setLoading(true);
      const response = await teamService.getTeams();
      // Handle both raw array or { data: [] } response formats
      setTeams(response.data || response);
    } catch (err) {
      console.error('Failed to fetch teams', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeams();
  }, [loadTeams]);

  return { teams, loading, reload: loadTeams };
};