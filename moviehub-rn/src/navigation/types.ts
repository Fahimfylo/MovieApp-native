import { NavigatorScreenParams } from '@react-navigation/native';

export type TabParamList = {
  home: undefined;
  discover: undefined;
  search: undefined;
  watchlist: undefined;
  parties: undefined;
  profile: undefined;
};

export type RootStackParamList = {
  welcome: undefined;
  login: undefined;
  register: undefined;
  forgot: undefined;
  verify: { email: string };
  tabs: NavigatorScreenParams<TabParamList>;
  movie_details: { movieId: string };
  player: { movieId: string; fromTimeSeconds?: number; partyId?: string };
  watch_party_room: { roomId: string };
  notifications: undefined;
  settings: undefined;
};
