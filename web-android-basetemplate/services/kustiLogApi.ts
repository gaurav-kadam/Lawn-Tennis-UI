import api from './api/api.service';

export type KustiLogPayload = {
  match_id: number;
  session: number;
  time: string;
  wrestler: string;
  move: string;
  points: number;
  point_type?: string;
  remarks?: string;
  red_score: number;
  blue_score: number;
};

export const createKustiLog = async (payload: KustiLogPayload) => {
  return api.post('/log', payload);
};
