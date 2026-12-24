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
  ForgotPassword: undefined;
  ResetPassword: { token: string };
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
    // IMDb ID string ("tt0111161") for OMDb-sourced movies, or omitted for seed-only movies
    providerMovieId?: string;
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
  AiChat: {
    movieContext?: {
      title: string;
      year?: number;
      genres: string[];
      director?: string;
      overview?: string;
    };
  };
};
