import { NavigatorScreenParams } from '@react-navigation/native';

export type RehabStackParamList = {
  Home: undefined;
  CategoryDetails: {
    bodyPartId: string;
    bodyPartName: string;
  };
  RehabPlan: {
    conditionId: string;
    conditionName: string;
    bodyPartId: string;
  };
  ExerciseDetail: {
    exerciseId: string;
    conditionId: string;
  };
};

export type FavoritesStackParamList = {
  Favorites: undefined;
  ExerciseDetail: {
    exerciseId: string;
    conditionId: string;
  };
};

export type ProgressStackParamList = {
  Progress: undefined;
};

export type RootTabParamList = {
  RehabTab: NavigatorScreenParams<RehabStackParamList>;
  FavoritesTab: NavigatorScreenParams<FavoritesStackParamList>;
  ProgressTab: NavigatorScreenParams<ProgressStackParamList>;
};
