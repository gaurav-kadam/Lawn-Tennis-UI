import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import matchService from '../services/match/match.service';

import {
  Match,
} from '../services/match/match.type';

export type MatchCompletionFilter =
  | 'all'
  | 'completed'
  | 'pending';

export const useMatches = (
  page = 1,
  pageSize = 10,
  completionFilter: MatchCompletionFilter = 'all'
) => {
  const [matches, setMatches] =
    useState<Match[]>([]);

  const [total, setTotal] =
    useState(0);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState('');

  const loadMatches =
    useCallback(async () => {
      try {
        setLoading(true);
        setError('');

        const params: Record<string, any> = {
          page,
          page_size: pageSize,
        };

        // =====================================================
        // COMPLETION FILTER
        // =====================================================

        if (completionFilter === 'completed') {
          params.status = 'COMPLETED';
        }

        if (completionFilter === 'pending') {
          params.status = 'LIVE';
        }

        // =====================================================
        // CALL REAL BACKEND
        // =====================================================

        const response =
          await matchService.getMatches(params);

        console.log(
          '========== GET MATCHES =========='
        );

        console.log(
          'MATCHES RESPONSE:',
          response
        );

        console.log(
          'MATCHES RESPONSE JSON:',
          JSON.stringify(
            response,
            null,
            2
          )
        );

        console.log(
          '================================'
        );

        // =====================================================
        // NORMALIZE BACKEND RESPONSE
        // =====================================================
        //
        // ApiService already returns:
        //
        // axiosResponse.data
        //
        // Therefore `response` is the actual backend body.
        //
        // We support these possible backend structures:
        //
        // 1. { data: { items: [], total: 10 } }
        //
        // 2. { items: [], total: 10 }
        //
        // 3. { data: [] }
        //
        // 4. { results: [], total: 10 }
        //
        // 5. []
        //
        // =====================================================

        const payload =
          response?.data ?? response;

        let items: any[] = [];

        let backendTotal = 0;

        // -----------------------------------------------------
        // CASE 1:
        // data = { items: [...] }
        // -----------------------------------------------------

        if (
          payload &&
          !Array.isArray(payload) &&
          Array.isArray(payload.items)
        ) {
          items = payload.items;

          backendTotal =
            Number(
              payload.total ??
              response?.total ??
              items.length
            );
        }

        // -----------------------------------------------------
        // CASE 2:
        // data = { matches: [...] }
        // -----------------------------------------------------

        else if (
          payload &&
          !Array.isArray(payload) &&
          Array.isArray(payload.matches)
        ) {
          items = payload.matches;

          backendTotal =
            Number(
              payload.total ??
              response?.total ??
              items.length
            );
        }

        // -----------------------------------------------------
        // CASE 3:
        // data = { results: [...] }
        // -----------------------------------------------------

        else if (
          payload &&
          !Array.isArray(payload) &&
          Array.isArray(payload.results)
        ) {
          items = payload.results;

          backendTotal =
            Number(
              payload.total ??
              response?.total ??
              items.length
            );
        }

        // -----------------------------------------------------
        // CASE 4:
        // data = [...]
        // -----------------------------------------------------

        else if (
          Array.isArray(payload)
        ) {
          items = payload;

          backendTotal =
            items.length;
        }

        // -----------------------------------------------------
        // CASE 5:
        // response itself contains items
        // -----------------------------------------------------

        else if (
          response &&
          Array.isArray(response.items)
        ) {
          items = response.items;

          backendTotal =
            Number(
              response.total ??
              items.length
            );
        }

        // =====================================================
        // MAP BACKEND MATCH DATA TO EXISTING UI
        // =====================================================

        const mappedItems: Match[] =
          items.map((match: any) => ({
            ...match,

            // -------------------------------------------------
            // Existing UI compatibility
            // -------------------------------------------------

            red_player:
              match.player1_name ??
              match.red_player ??
              match.red_player_name ??
              match.player1 ??
              '',

            blue_player:
              match.player2_name ??
              match.blue_player ??
              match.blue_player_name ??
              match.player2 ??
              '',

            // -------------------------------------------------
            // Doubles players
            // -------------------------------------------------

            player3_name:
              match.player3_name ??
              match.player3 ??
              '',

            player4_name:
              match.player4_name ??
              match.player4 ??
              '',

            // -------------------------------------------------
            // Completion
            // -------------------------------------------------

            is_completed:
              match.status === 'COMPLETED' ||
              match.is_completed === true ||
              match.is_completed === 1 ||
              match.is_completed === '1',
          }));

        console.log(
          'MATCH ITEMS:',
          items
        );

        console.log(
          'MAPPED MATCHES:',
          mappedItems
        );

        console.log(
          'TOTAL:',
          backendTotal
        );

        // =====================================================
        // UPDATE STATE
        // =====================================================

        setMatches(mappedItems);

        setTotal(
          backendTotal
        );

      } catch (err: any) {
        console.error(
          'Fetch Tennis matches error:',
          err
        );

        console.error(
          'Fetch Tennis matches error response:',
          err?.response?.data
        );

        setError(
          err?.response?.data?.message ??
          err?.message ??
          'Failed to fetch matches'
        );

        setMatches([]);

        setTotal(0);

      } finally {
        setLoading(false);
      }
    }, [
      page,
      pageSize,
      completionFilter,
    ]);

  // =========================================================
  // LOAD MATCHES
  // =========================================================

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  // =========================================================
  // RETURN
  // =========================================================

  return {
    matches,
    total,
    loading,
    error,
    reload: loadMatches,
  };
};