/*************************************************
 * CineCircle
 * DiscoverScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IMovie } from '../../entities';
import { MovieCard } from '../../components/movie/MovieCard';
import { EmptyState } from '../../components/common/EmptyState';
import { MovieCardSkeleton } from '../../components/common/SkeletonCard';
import { useAppSelector, useAppDispatch, useDebounce, useToast } from '../../hooks';
import {
  useLazySearchMoviesQuery,
  useGetPopularMoviesQuery,
} from '../../redux/services/moviesService';
import { setWatchlistItem, removeWatchlistItem } from '../../redux/slices/appSlice';
import { transformApiMovie } from '../../utils/helpers';
import { movies as seedMovies } from '../../utils/storeData';
import { GENRES, LANGUAGES } from '../../utils/constants';

export function DiscoverScreen() {
  const dispatch = useAppDispatch();
  const { showSuccess } = useToast();

  const watchlist = useAppSelector(state => state.app.watchlist);

  const [query, setQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('All films');
  const [languageFilter, setLanguageFilter] = useState('All languages');
  const debouncedQuery = useDebounce(query, 300);

  const [searchMovies, { data: searchData, isLoading: searchLoading }] =
    useLazySearchMoviesQuery();

  const {
    data: popularData,
    isLoading: popularLoading,
    refetch: refetchPopular,
  } = useGetPopularMoviesQuery();

  const [refreshing, setRefreshing] = useState(false);

  React.useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      searchMovies(debouncedQuery.trim());
    }
  }, [debouncedQuery]);

  const remoteMovies = useMemo(() => {
    if (debouncedQuery.trim().length >= 2 && searchData?.data) {
      // Search returns lite objects (title + year + posterPath only).
      // If the API returned an empty array (e.g. OMDb rate-limited), return null
      // so the caller falls back to seed data.
      const results = searchData.data.map(transformApiMovie);
      return results.length > 0 ? results : null;
    }
    if (popularData?.data && popularData.data.length > 0) {
      return popularData.data.map(transformApiMovie);
    }
    // API returned empty (rate-limited, no results, or error) — signal fallback.
    return null;
  }, [debouncedQuery, searchData, popularData]);

  const displayMovies: IMovie[] = useMemo(() => {
    const isSearching = debouncedQuery.trim().length >= 2;

    if (isSearching) {
      // During active search: show API results if any, otherwise empty
      // (don't mix seed data into search results).
      return remoteMovies ?? [];
    }

    // Browse mode: show API movies if available, fall back to seed data.
    const base = remoteMovies ?? seedMovies;
    return base.filter(movie => {
      const matchesGenre =
        genreFilter === 'All films' || movie.genres.includes(genreFilter);
      const matchesLang =
        languageFilter === 'All languages' ||
        movie.language === languageFilter;
      return matchesGenre && matchesLang;
    });
  }, [remoteMovies, genreFilter, languageFilter, debouncedQuery]);

  const isLoading =
    (debouncedQuery.trim().length >= 2 ? searchLoading : popularLoading) &&
    !remoteMovies;

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetchPopular();
    setRefreshing(false);
  };

  const handleWatchlistToggle = (movie: IMovie) => {
    const id = movie.id;
    if (watchlist[id]) {
      dispatch(removeWatchlistItem(id));
      showSuccess('Removed from watchlist');
    } else {
      dispatch(setWatchlistItem({ id, status: 'want' }));
      showSuccess('Added to watchlist');
    }
  };

  const render_search = () => (
    <View style={styles.searchContainer}>
      <Feather name="search" size={moderateScale(15)} color={COLOR.textMuted} />
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search by title, director..."
        placeholderTextColor={COLOR.textMuted}
        style={styles.searchInput}
        returnKeyType="search"
        autoCorrect={false}
      />
      {query.length > 0 && (
        <TouchableOpacity
          onPress={() => setQuery('')}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <Feather name="x" size={moderateScale(15)} color={COLOR.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  );

  const render_filters = () => (
    <View style={styles.filters}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.filterRow}>
          {GENRES.map(g => (
            <TouchableOpacity
              key={g}
              onPress={() => setGenreFilter(g === genreFilter ? 'All films' : g)}
              style={[
                styles.filterChip,
                genreFilter === g && styles.filterChipActive,
              ]}>
              <Text
                style={[
                  styles.filterChipText,
                  genreFilter === g && styles.filterChipTextActive,
                ]}>
                {g}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.filterRow}>
          {LANGUAGES.map(l => (
            <TouchableOpacity
              key={l}
              onPress={() =>
                setLanguageFilter(l === languageFilter ? 'All languages' : l)
              }
              style={[
                styles.filterChip,
                languageFilter === l && styles.filterChipActive,
              ]}>
              <Text
                style={[
                  styles.filterChipText,
                  languageFilter === l && styles.filterChipTextActive,
                ]}>
                {l}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );

  const render_heading = () => (
    <View style={styles.pageHeader}>
      <Text style={styles.eyebrow}>THE MOVIE SHELF</Text>
      <Text style={styles.pageTitle}>Find your next favorite.</Text>
      <Text style={styles.pageSubtitle}>
        {isLoading
          ? 'Searching…'
          : debouncedQuery.trim().length >= 2
            ? `${displayMovies.length} result${displayMovies.length !== 1 ? 's' : ''} for "${debouncedQuery.trim()}"`
            : `${displayMovies.length} film${displayMovies.length !== 1 ? 's' : ''}`}
      </Text>
    </View>
  );

  const render_skeleton = () => (
    <View style={styles.grid}>
      {[1, 2, 3, 4].map(k => (
        <MovieCardSkeleton key={k} />
      ))}
    </View>
  );

  const render_grid = () => {
    if (isLoading) return render_skeleton();
    if (!displayMovies.length) {
      const isSearching = debouncedQuery.trim().length >= 2;
      return (
        <EmptyState
          icon="🎬"
          title={isSearching ? 'No results found' : 'No films found'}
          text={
            isSearching
              ? `Nothing matched "${debouncedQuery.trim()}". Try a different title.`
              : 'Try a different title or loosen the filters.'
          }
        />
      );
    }
    return (
      <View style={styles.grid}>
        {displayMovies.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            watchlistStatus={
              watchlist[movie.id] as 'want' | 'watched' | undefined
            }
            onWatchlistToggle={() => handleWatchlistToggle(movie)}
          />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={[]}
        keyExtractor={() => 'list'}
        renderItem={null}
        ListHeaderComponent={
          <View style={styles.headerContent}>
            {render_heading()}
            {render_search()}
            {render_filters()}
            {render_grid()}
          </View>
        }
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={COLOR.primary1}
            colors={[COLOR.primary1]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  scroll: {
    paddingBottom: scale(32),
  },
  headerContent: {
    paddingHorizontal: scale(16),
    gap: scale(14),
  },
  pageHeader: {
    paddingTop: scale(16),
    gap: scale(4),
  },
  eyebrow: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    letterSpacing: 1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  pageTitle: {
    fontSize: FONT_SIZE.xxl,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.extraBold,
    letterSpacing: -0.3,
  },
  pageSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLOR.surface,
    borderWidth: 1,
    borderColor: COLOR.border,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    gap: scale(8),
  },
  searchInput: {
    flex: 1,
    fontSize: FONT_SIZE.md,
    color: COLOR.text,
    paddingVertical: scale(12),
  },
  filters: {
    gap: scale(8),
  },
  filterRow: {
    flexDirection: 'row',
    gap: scale(6),
    paddingRight: scale(4),
  },
  filterChip: {
    paddingHorizontal: scale(12),
    paddingVertical: scale(6),
    borderRadius: scale(20),
    borderWidth: 1,
    borderColor: COLOR.border,
    backgroundColor: COLOR.surface,
  },
  filterChipActive: {
    borderColor: COLOR.primary1,
    backgroundColor: `${COLOR.primary1}22`,
  },
  filterChipText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  filterChipTextActive: {
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(12),
    marginTop: scale(4),
  },
});
