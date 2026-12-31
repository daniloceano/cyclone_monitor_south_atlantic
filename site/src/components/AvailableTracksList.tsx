"use client";

/**
 * AvailableTracksList — shows available tracks when no track is selected.
 *
 * This component:
 * - Displays a searchable, paginated list of tracks
 * - Allows filtering by track_id (numeric)
 * - Shows essential info: track_id, genesis (start), lysis (end)
 * - Respects filters applied in FilterPanel (only shows filtered tracks)
 *
 * Strategy for large result sets:
 * - Search box: filter by track_id or year prefix
 * - Pagination: 10 items per page (reasonable UX without overwhelming)
 * - When many tracks are available, user can narrow down search
 */

import { useEffect, useState, useMemo } from "react";
import { TrackSummary } from "@/types/cyclone";
import { useI18n } from "@/i18n";
import { SearchState, isSearchActive, searchTracks } from "@/lib/search";
import { loadTracks } from "@/lib/analysis";
import { DOWNLOADS, downloadList } from "@/lib/download";
import DownloadButton from "./analysis/DownloadButton";
import SearchBox from "./SearchBox";

interface AvailableTracksListProps {
  /** Cyclones on the map: inside the filters and the date/place search. */
  tracks: TrackSummary[];
  /** Every cyclone loaded, to say what the search finds outside the filters. */
  allTracks: TrackSummary[];
  search: SearchState;
  onSearchChange: (s: SearchState) => void;
  onRemoveFilters: () => void;
  dateRange: { start: string; end: string };
  onTrackSelect: (track: TrackSummary) => void;
  /** Address of this view, written in the downloaded list; null hides the download. */
  getLink: (() => string) | null;
}

const ITEMS_PER_PAGE = 10;

const matchesText = (track: TrackSummary, query: string) =>
  String(track.id).includes(query) || String(track.year).includes(query);

export default function AvailableTracksList({
  tracks,
  allTracks,
  search,
  onSearchChange,
  onRemoveFilters,
  dateRange,
  onTrackSelect,
  getLink,
}: AvailableTracksListProps) {
  const { t, m, f } = useI18n();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Text search (ID or year); the date/place search already shaped `tracks`.
  const query = searchQuery.trim();
  const filteredTracks = useMemo(() => {
    if (!query) return tracks;
    return tracks.filter((track) => matchesText(track, query));
  }, [tracks, query]);

  // What the same searches find outside the filters, so an empty list explains itself.
  const outside = useMemo(() => {
    if (!query && !isSearchActive(search)) return 0;
    const all = searchTracks(allTracks, search);
    const matches = query ? all.filter((track) => matchesText(track, query)) : all;
    return matches.length - filteredTracks.length;
  }, [allTracks, search, query, filteredTracks]);

  // A new list starts at its first page.
  useEffect(() => setCurrentPage(1), [tracks]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredTracks.length / ITEMS_PER_PAGE));
  const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIdx = startIdx + ITEMS_PER_PAGE;
  const paginatedTracks = filteredTracks.slice(startIdx, endIdx);

  // Reset to page 1 when search changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(Math.max(1, Math.min(newPage, totalPages)));
  };

  const handleSelectTrack = (track: TrackSummary) => {
    onTrackSelect(track);
    setSearchQuery("");
    setCurrentPage(1);
  };

  return (
    <div className="flex flex-col flex-1 md:overflow-hidden bg-white">
      {/* Header */}
      <div className="px-3 py-3 border-b border-gray-200 flex-shrink-0">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">{t.list.title}</h3>
        <p className="text-xs text-gray-500 mb-2">
          {tracks.length > 0 ? t.list.count(tracks.length, f.int(tracks.length)) : t.list.none}
        </p>

        {/* Search box */}
        <input
          type="text"
          placeholder={t.search.idOrYear}
          value={searchQuery}
          onChange={handleSearchChange}
          className="w-full px-2.5 py-1.5 text-sm border border-gray-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <SearchBox
          search={search}
          onChange={onSearchChange}
          firstDay={dateRange.start.slice(0, 10)}
          lastDay={dateRange.end.slice(0, 10)}
        />
        {outside > 0 && (
          <p className="mt-2 text-xs text-gray-600" data-testid="outside-filters">
            {t.search.outside(outside, f.int(outside))}{" "}
            <button onClick={onRemoveFilters} className="text-blue-600 hover:underline">
              {t.search.removeFilters}
            </button>
          </p>
        )}
      </div>

      {DOWNLOADS && getLink && filteredTracks.length > 0 && (
        <div className="px-3 py-1.5 flex-shrink-0">
          <DownloadButton
            label={m.analysis.actions.list}
            onDownload={async () =>
              downloadList(await loadTracks(), filteredTracks, getLink(), "cyclones_filtered.csv",
                `Cyclones of the list${query ? ` with "${query}" in the number or year` : ""}, with the filters and the search of the link below`)
            }
            testId="download-map-list"
          />
        </div>
      )}

      {/* Results info */}
      {filteredTracks.length > 0 && (
        <div className="px-3 py-1.5 text-xs text-gray-600 bg-gray-50 flex-shrink-0">
          {t.list.showing(f.int(startIdx + 1), f.int(Math.min(endIdx, filteredTracks.length)), f.int(filteredTracks.length))}
        </div>
      )}

      {/* Tracks list */}
      <div className="flex-1 md:min-h-[12rem] md:overflow-y-auto">
        {paginatedTracks.length > 0 ? (
          <ul className="divide-y divide-gray-200">
            {paginatedTracks.map((track) => (
              <li key={track.id}>
                <button
                  onClick={() => handleSelectTrack(track)}
                  className="w-full text-left px-3 py-2.5 hover:bg-blue-50 transition-colors focus:outline-none focus:bg-blue-100"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-gray-900 truncate">
                        {track.id}
                      </div>
                      <div className="text-xs text-gray-600 mt-0.5">
                        {t.list.genesis}: {f.datetime(track.start)}
                      </div>
                      <div className="text-xs text-gray-600">
                        {t.list.lysis}: {f.datetime(track.end)}
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 flex-shrink-0 pt-0.5">
                      {track.year}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="flex items-center justify-center h-32 text-center px-3">
            <div className="text-gray-500 text-sm">
              {query || isSearchActive(search) ? (
                <>
                  <p className="font-medium mb-1">{t.list.notFound}</p>
                  <p className="text-xs">{t.list.tryOther}</p>
                </>
              ) : (
                <>
                  <p className="font-medium mb-1">{t.list.none}</p>
                  <p className="text-xs">{t.list.adjust}</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="px-3 py-2.5 border-t border-gray-200 flex-shrink-0 flex items-center justify-between gap-2">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {t.list.prev}
          </button>

          <span className="text-xs text-gray-600">
            {t.list.page(f.int(currentPage), f.int(totalPages))}
          </span>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {t.list.next}
          </button>
        </div>
      )}
    </div>
  );
}
