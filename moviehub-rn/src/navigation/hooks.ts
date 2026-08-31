import { useNavigation, useRoute, NavigationProp, RouteProp } from '@react-navigation/native';
import { RootStackParamList, TabParamList } from './types';

export type RootNavigationProp = NavigationProp<RootStackParamList>;

export function useRootNavigation() {
  return useNavigation<RootNavigationProp>();
}

export function useAppRoute<T extends keyof RootStackParamList>() {
  return useRoute<RouteProp<RootStackParamList, T>>();
}
