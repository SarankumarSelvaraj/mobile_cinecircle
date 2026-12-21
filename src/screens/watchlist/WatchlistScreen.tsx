/*************************************************
 * CineCircle
 * WatchlistScreen.tsx
 * Created by Sarankumar on 14/12/2024
 * Copyright ©
 *************************************************/

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ListRenderItem,
  ActivityIndicator,
} from 'react-native';
import { scale, moderateScale } from 'react-native-size-matters';
import Feather from 'react-native-vector-icons/Feather';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLOR, FONT_SIZE, FONT_WEIGHT } from '../../configs';
import { IMovie, IWatchlistItem } from '../../entities';
import { MovieCard } from '../../components/movie/MovieCard';
import { EmptyState } from '../../components/common/EmptyState';
import { useAppSelector, useAppDispatch, useToast } from '../../hooks';
import { setWatchlistItem, removeWatchlistItem, setWatchlist, setWatchlistIds } from '../../redux/slices/appSlice';
import {
  useGetWatchlistQuery,
  useAddToWatchlistMutation,
  useUpdateWatchlistItemMutation,
  useRemoveFromWatchlistMutation,
} from '../../redux/services/socialService';
import { transformApiMovie } from '../../utils/helpers';

type TabType = 'want' | 'watched';

export function WatchlistScreen() {
  const dispatch = useAppDispatch();
  const { showSuccess, showError } = useToast();

  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const watchlistIds = useAppSelector(state => state.app.watchlistIds);

  const [tab, setTab] = useState<TabType>('want');

  const {
    data: watchlistData,
    isLoading,
    refetch,
  } = useGetWatchlistQuery(undefined, { skip: !isAuthenticated });

  // Sync backend watchlist into local Redux on load
  useEffect(() => {
    if (!watchlistData?.data) return;
    const statusMap: Record<string, 'want' | 'watched'> = {};
    const idMap: Record<string, string> = {};
    watchlistData.data.forEach((item: IWatchlistItem) => {
      const movieId = String(item.providerMovieId);
      statusMap[movieId] = item.status === 'WATCHED' ? 'watched' : 'want';
      idMap[movieId] = item._id;
    });
    dispatch(setWatchlist(statusMap));
    dispatch(setWatchlistIds(idMap));
  }, [watchlistData]);

  const [addToWatchlist] = useAddToWatchlistMutation();
  const [updateWatchlistItem] = useUpdateWatchlistItemMutation();
  const [removeFromWatchlist] = useRemoveFromWatchlistMutation();

  // Build movie list from API watchlist data
  const allItems: IWatchlistItem[] = watchlistData?.data ?? [];
  const wantItems = allItems.filter(i => i.status === 'WANT_TO_WATCH');
  const watchedItems = allItems.filter(i => i.status === 'WATCHED');
  const displayItems = tab === 'want' ? wantItems : watchedItems;

  const wantCount = wantItems.length;
  const watchedCount = watchedItems.length;

  const getMovie = (item: IWatchlistItem): IMovie | null => {
    if (item.movie) return transformApiMovie(item.movie);
    return null;
  };

  const handleMarkWatched = async (item: IWatchlistItem) => {
    const itemId = watchlistIds[String(item.providerMovieId)];
    if (!itemId) return;
    try {
      await updateWatchlistItem({ itemId, status: 'WATCHED' }).unwrap();
      dispatch(setWatchlistItem({ id: String(item.providerMovieId), status: 'watched' }));
      showSuccess('Marked as watched');
      refetch();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to update.');
    }
  };

  const handleMoveToWant = async (item: IWatchlistItem) => {
    const itemId = watchlistIds[String(item.providerMovieId)];
    if (!itemId) return;
    try {
      await updateWatchlistItem({ itemId, status: 'WANT_TO_WATCH' }).unwrap();
      dispatch(setWatchlistItem({ id: String(item.providerMovieId), status: 'want' }));
      showSuccess('Moved to watch next');
      refetch();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to update.');
    }
  };

  const handleRemove = async (item: IWatchlistItem) => {
    const itemId = watchlistIds[String(item.providerMovieId)];
    if (!itemId) return;
    try {
      await removeFromWatchlist(itemId).unwrap();
      dispatch(removeWatchlistItem(String(item.providerMovieId)));
      showSuccess('Removed from watchlist');
      refetch();
    } catch (err: any) {
      showError(err?.data?.error?.message ?? 'Failed to remove.');
    }
  };

  const render_header = () => (
    <View style={styles.header}>
      <View>
        <Text style={styles.eyebrow}>YOUR PERSONAL CINEMA</Text>
        <Text style={styles.pageTitle}>A list that gets you.</Text>
        <Text style={styles.pageSubtitle}>
          Every film you want to meet, and every one you already have.
        </Text>
      </View>
      <View style={styles.statRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{String(wantCount).padStart(2, '0')}</Text>
          <Text style={styles.statLabel}>to watch</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{String(watchedCount).padStart(2, '0')}</Text>
          <Text style={styles.statLabel}>watched</Text>
        </View>
      </View>
    </View>
  );

  const render_tabs = () => (
    <View style={styles.tabs}>
      <TouchableOpacity
        onPress={() => setTab('want')}
        style={[styles.tab, tab === 'want' && styles.tabActive]}>
        <Text style={[styles.tabText, tab === 'want' && styles.tabTextActive]}>
          Want to watch ({wantCount})
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => setTab('watched')}
        style={[styles.tab, tab === 'watched' && styles.tabActive]}>
        <Text
          style={[styles.tabText, tab === 'watched' && styles.tabTextActive]}>
          Watched ({watchedCount})
        </Text>
      </TouchableOpacity>
    </View>
  );

  const render_item: ListRenderItem<IWatchlistItem> = ({ item }) => {
    const movie = getMovie(item);
    if (!movie) return null;
    return (
      <View style={styles.movieItem}>
        <MovieCard
          movie={movie}
          watchlistStatus={
            item.status === 'WATCHED' ? 'watched' : 'want'
          }
        />
        <View style={styles.movieActions}>
          {tab === 'want' ? (
            <TouchableOpacity
              onPress={() => handleMarkWatched(item)}
              style={styles.movieAction}>
              <Text style={styles.movieActionText}>✓ Mark watched</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => handleMoveToWant(item)}
              style={styles.movieAction}>
              <Text style={styles.movieActionText}>+ Watch again</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => handleRemove(item)}
            style={styles.removeButton}
            hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <Text style={styles.removeIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ActivityIndicator
          color={COLOR.primary1}
          size="large"
          style={styles.loader}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={displayItems}
        keyExtractor={item => item._id}
        renderItem={render_item}
        numColumns={2}
        columnWrapperStyle={styles.row}
        ListHeaderComponent={
          <View>
            {render_header()}
            {render_tabs()}
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={tab === 'want' ? '🔖' : '✓'}
            title={
              tab === 'want'
                ? 'Your watch-next list is open'
                : 'Your watched shelf is waiting'
            }
            text={
              tab === 'want'
                ? 'Save a film that catches your eye. Future-you will be grateful.'
                : 'Mark a film as watched and it will find a home here.'
            }
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLOR.bg,
  },
  loader: {
    flex: 1,
  },
  list: {
    paddingHorizontal: scale(16),
    paddingBottom: scale(32),
  },
  header: {
    paddingVertical: scale(16),
    gap: scale(16),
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
    marginTop: scale(2),
  },
  pageSubtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    lineHeight: FONT_SIZE.sm * 1.5,
  },
  statRow: {
    flexDirection: 'row',
    backgroundColor: COLOR.surface,
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: COLOR.border,
    padding: scale(16),
    alignItems: 'center',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: scale(2),
  },
  statValue: {
    fontSize: FONT_SIZE.xxl,
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.extraBold,
  },
  statLabel: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: scale(32),
    backgroundColor: COLOR.border,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLOR.border,
    marginBottom: scale(14),
  },
  tab: {
    flex: 1,
    paddingVertical: scale(12),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: COLOR.primary1,
  },
  tabText: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
    fontWeight: FONT_WEIGHT.medium,
  },
  tabTextActive: {
    color: COLOR.primary1,
    fontWeight: FONT_WEIGHT.semiBold,
  },
  row: {
    gap: scale(12),
    marginBottom: scale(16),
  },
  movieItem: {
    flex: 1,
    gap: scale(6),
  },
  movieActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: scale(4),
  },
  movieAction: {
    flex: 1,
    paddingVertical: scale(6),
    backgroundColor: COLOR.surface,
    borderRadius: scale(6),
    borderWidth: 1,
    borderColor: COLOR.border,
    alignItems: 'center',
  },
  movieActionText: {
    fontSize: FONT_SIZE.xs,
    color: COLOR.text,
    fontWeight: FONT_WEIGHT.medium,
  },
  removeButton: {
    padding: scale(6),
  },
  removeIcon: {
    fontSize: FONT_SIZE.sm,
    color: COLOR.textMuted,
  },
});
