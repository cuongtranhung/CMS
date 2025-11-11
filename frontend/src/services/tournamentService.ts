import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export interface Tournament {
  id: string;
  name: string;
  description: string;
  type: 'single-elimination' | 'double-elimination' | 'round-robin';
  sport: 'pickleball' | 'tennis';
  venueId: string;
  venueName?: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  status: 'upcoming' | 'registration' | 'ongoing' | 'completed' | 'cancelled';
  maxParticipants: number;
  currentParticipants: number;
  entryFee: number;
  prizePool: number;
  prizesDistributed: number;
  rules?: string;
  contact?: string;
  posterUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  tournamentId: string;
  userId: string;
  userName: string;
  userPhone: string;
  skillLevel?: string;
  seedNumber?: number;
  status: 'registered' | 'confirmed' | 'checked-in' | 'withdrawn';
  registeredAt: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  paymentAmount: number;
}

export interface Match {
  id: string;
  tournamentId: string;
  round: number;
  roundName: string;
  matchNumber: number;
  participant1Id?: string;
  participant1Name?: string;
  participant1Score?: number;
  participant2Id?: string;
  participant2Name?: string;
  participant2Score?: number;
  winnerId?: string;
  courtId?: string;
  courtName?: string;
  scheduledTime?: string;
  startTime?: string;
  endTime?: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'walkover' | 'cancelled';
  bracketType?: 'winner' | 'loser';
  nextMatchId?: string;
}

export interface BracketStructure {
  rounds: Round[];
  matches: Match[];
  participants: Participant[];
}

export interface Round {
  roundNumber: number;
  roundName: string;
  matches: Match[];
}

export interface Prize {
  id: string;
  tournamentId: string;
  position: number;
  positionName: string;
  amount: number;
  recipientId?: string;
  recipientName?: string;
  paidAt?: string;
  status: 'pending' | 'distributed';
}

export interface TournamentStats {
  totalRevenue: number;
  participantCount: number;
  matchesCompleted: number;
  matchesTotal: number;
  averageMatchDuration: number;
  photoCount: number;
  customerSatisfaction?: number;
}

export interface Photo {
  id: string;
  tournamentId: string;
  url: string;
  thumbnailUrl: string;
  caption?: string;
  uploadedBy: string;
  uploadedAt: string;
  matchId?: string;
}

class TournamentService {
  // Tournament CRUD
  async getTournaments(filters?: {
    status?: string;
    sport?: string;
    venueId?: string;
    search?: string;
  }): Promise<Tournament[]> {
    const response = await axios.get(`${API_URL}/tournaments`, { params: filters });
    return response.data;
  }

  async getTournamentById(id: string): Promise<Tournament> {
    const response = await axios.get(`${API_URL}/tournaments/${id}`);
    return response.data;
  }

  async createTournament(data: Partial<Tournament>): Promise<Tournament> {
    const response = await axios.post(`${API_URL}/tournaments`, data);
    return response.data;
  }

  async updateTournament(id: string, data: Partial<Tournament>): Promise<Tournament> {
    const response = await axios.put(`${API_URL}/tournaments/${id}`, data);
    return response.data;
  }

  async deleteTournament(id: string): Promise<void> {
    await axios.delete(`${API_URL}/tournaments/${id}`);
  }

  async updateTournamentStatus(id: string, status: Tournament['status']): Promise<Tournament> {
    const response = await axios.patch(`${API_URL}/tournaments/${id}/status`, { status });
    return response.data;
  }

  // Participant Management
  async getParticipants(tournamentId: string): Promise<Participant[]> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/participants`);
    return response.data;
  }

  async registerParticipant(
    tournamentId: string,
    data: Partial<Participant>
  ): Promise<Participant> {
    const response = await axios.post(
      `${API_URL}/tournaments/${tournamentId}/participants`,
      data
    );
    return response.data;
  }

  async updateParticipant(
    tournamentId: string,
    participantId: string,
    data: Partial<Participant>
  ): Promise<Participant> {
    const response = await axios.put(
      `${API_URL}/tournaments/${tournamentId}/participants/${participantId}`,
      data
    );
    return response.data;
  }

  async withdrawParticipant(tournamentId: string, participantId: string): Promise<void> {
    await axios.delete(`${API_URL}/tournaments/${tournamentId}/participants/${participantId}`);
  }

  async assignSeeding(
    tournamentId: string,
    seeding: { participantId: string; seedNumber: number }[]
  ): Promise<void> {
    await axios.post(`${API_URL}/tournaments/${tournamentId}/seeding`, { seeding });
  }

  // Bracket Management
  async getBracket(tournamentId: string): Promise<BracketStructure> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/bracket`);
    return response.data;
  }

  async generateBracket(tournamentId: string): Promise<BracketStructure> {
    const response = await axios.post(`${API_URL}/tournaments/${tournamentId}/bracket/generate`);
    return response.data;
  }

  async regenerateBracket(tournamentId: string): Promise<BracketStructure> {
    const response = await axios.post(`${API_URL}/tournaments/${tournamentId}/bracket/regenerate`);
    return response.data;
  }

  // Match Management
  async getMatches(tournamentId: string, filters?: { round?: number; status?: string }): Promise<Match[]> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/matches`, {
      params: filters,
    });
    return response.data;
  }

  async getMatchById(tournamentId: string, matchId: string): Promise<Match> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/matches/${matchId}`);
    return response.data;
  }

  async scheduleMatch(
    tournamentId: string,
    matchId: string,
    data: { courtId: string; scheduledTime: string }
  ): Promise<Match> {
    const response = await axios.patch(
      `${API_URL}/tournaments/${tournamentId}/matches/${matchId}/schedule`,
      data
    );
    return response.data;
  }

  async updateMatchScore(
    tournamentId: string,
    matchId: string,
    data: {
      participant1Score: number;
      participant2Score: number;
      winnerId?: string;
      status?: Match['status'];
    }
  ): Promise<Match> {
    const response = await axios.patch(
      `${API_URL}/tournaments/${tournamentId}/matches/${matchId}/score`,
      data
    );
    return response.data;
  }

  async startMatch(tournamentId: string, matchId: string): Promise<Match> {
    const response = await axios.post(
      `${API_URL}/tournaments/${tournamentId}/matches/${matchId}/start`
    );
    return response.data;
  }

  async completeMatch(tournamentId: string, matchId: string): Promise<Match> {
    const response = await axios.post(
      `${API_URL}/tournaments/${tournamentId}/matches/${matchId}/complete`
    );
    return response.data;
  }

  // Standings & Results
  async getStandings(tournamentId: string): Promise<Participant[]> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/standings`);
    return response.data;
  }

  async getLeaderboard(tournamentId: string): Promise<Participant[]> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/leaderboard`);
    return response.data;
  }

  // Prize Management
  async getPrizes(tournamentId: string): Promise<Prize[]> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/prizes`);
    return response.data;
  }

  async configurePrizes(tournamentId: string, prizes: Partial<Prize>[]): Promise<Prize[]> {
    const response = await axios.post(`${API_URL}/tournaments/${tournamentId}/prizes`, { prizes });
    return response.data;
  }

  async distributePrize(
    tournamentId: string,
    prizeId: string,
    data: { recipientId: string }
  ): Promise<Prize> {
    const response = await axios.post(
      `${API_URL}/tournaments/${tournamentId}/prizes/${prizeId}/distribute`,
      data
    );
    return response.data;
  }

  // Photos & Media
  async getPhotos(tournamentId: string): Promise<Photo[]> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/photos`);
    return response.data;
  }

  async uploadPhoto(
    tournamentId: string,
    formData: FormData
  ): Promise<Photo> {
    const response = await axios.post(
      `${API_URL}/tournaments/${tournamentId}/photos`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    return response.data;
  }

  async deletePhoto(tournamentId: string, photoId: string): Promise<void> {
    await axios.delete(`${API_URL}/tournaments/${tournamentId}/photos/${photoId}`);
  }

  // Analytics & Stats
  async getTournamentStats(tournamentId: string): Promise<TournamentStats> {
    const response = await axios.get(`${API_URL}/tournaments/${tournamentId}/stats`);
    return response.data;
  }

  async getPublicTournament(id: string): Promise<Tournament> {
    const response = await axios.get(`${API_URL}/public/tournaments/${id}`);
    return response.data;
  }

  async getPublicBracket(tournamentId: string): Promise<BracketStructure> {
    const response = await axios.get(`${API_URL}/public/tournaments/${tournamentId}/bracket`);
    return response.data;
  }
}

export default new TournamentService();
