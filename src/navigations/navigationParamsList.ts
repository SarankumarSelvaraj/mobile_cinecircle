/*************************************************
 * CineCircle
 * navigationParamsList.ts
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

export type RootStackParamList = {
  Splash: undefined;
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  FeedTab: undefined;
  DiscoverTab: undefined;
  WatchlistTab: undefined;
  CommunityTab: undefined;
  ProfileTab: undefined;
};

export type MainStackParamList = {
  HomeTabs: undefined;
  MovieDetail: {
    movieId: string;
    providerMovieId?: number;
  };
  WriteReview: {
    movieId: string;
    providerMovieId: number;
    existingReviewId?: string;
    existingRating?: number;
    existingTitle?: string;
    existingBody?: string;
    existingSpoiler?: boolean;
  };
  PostDetail: {
    postId: string;
  };
  UserProfile: {
    username: string;
  };
  EditProfile: undefined;
  Trending: undefined;
  Notifications: undefined;
};
