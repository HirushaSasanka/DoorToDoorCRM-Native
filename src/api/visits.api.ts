import client from './client';

export interface Visit {
  id: string;
  salesperson: {
    id: string;
    name: string;
    email: string;
  };
  latitude: number;
  longitude: number;
  entryTime: string;
  exitTime: string | null;
  status: 'AGREED' | 'FOLLOW_UP' | 'DECLINED';
  notes: string | null;
  locationAddress: string | null;
  createdAt: string;
}

export interface CreateVisitPayload {
  latitude: number;
  longitude: number;
  entryTime: string;
  exitTime?: string;
  status: 'AGREED' | 'FOLLOW_UP' | 'DECLINED';
  notes?: string;
  locationAddress?: string;
}

export const createVisit = async (data: CreateVisitPayload): Promise<Visit> => {
  const res = await client.post('/visits', data);
  return res.data;
};

export const getAllVisits = async (): Promise<Visit[]> => {
  const res = await client.get('/visits');
  return res.data;
};

export const getMyVisits = async (): Promise<Visit[]> => {
  const res = await client.get('/visits/my');
  return res.data;
};
