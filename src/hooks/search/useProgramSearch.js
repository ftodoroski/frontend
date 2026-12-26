import { useEffect, useMemo, useState } from 'react';

const MAX_SEARCH_LENGTH = 80;

export function useProgramSearch({
    query = '',
    programs = [],
    genres = [],
    debounceMs = 800,
}) {
    const [debouncedQuery, setDebouncedQuery] = useState(query);
    const [isDebouncing, setIsDebouncing] = useState(false);

    // 1-second debounce: resets whenever query changes before timer finishes
    useEffect(() => {
        const trimmed = query.slice(0, MAX_SEARCH_LENGTH).trim();

        if (!trimmed) {
            setDebouncedQuery('');
            setIsDebouncing(false);
            return;
        }

        if (trimmed === debouncedQuery) {
            setIsDebouncing(false);
            return;
        }

        setIsDebouncing(true);
        const timerId = setTimeout(() => {
            setDebouncedQuery(trimmed);
            setIsDebouncing(false);
        }, debounceMs);

        return () => clearTimeout(timerId);
    }, [query, debounceMs, debouncedQuery]);

    const results = useMemo(() => {
        const normalized = debouncedQuery.toLowerCase();
        if (!normalized) return [];

        const programsList = Array.isArray(programs)
            ? programs
            : Object.values(programs || {});
        const genresList = Array.isArray(genres)
            ? genres
            : Object.values(genres || {});

        // 1. Find genres matching the query (case-insensitive)
        const matchingGenreIds = new Set(
            genresList
                .filter((g) => g.name?.toLowerCase().includes(normalized))
                .map((g) => g.id)
        );

        // 2. Score direct matches (title, genre, director, studio)
        const directMatches = [];
        const directMatchIds = new Set();
        const relatedGenreIds = new Set(matchingGenreIds);

        programsList.forEach((program) => {
            const titleLower = program.title?.toLowerCase() || '';
            const directorLower = program.director?.toLowerCase() || '';
            const studioLower = program.production_company?.toLowerCase() || '';
            const programGenres = Array.isArray(program.genres) ? program.genres : [];

            const isTitlePrefix = titleLower.startsWith(normalized);
            const isTitleMatch = titleLower.includes(normalized);
            const isGenreMatch = programGenres.some((gid) => matchingGenreIds.has(gid));
            const isCreatorMatch =
                directorLower.includes(normalized) || studioLower.includes(normalized);

            if (isTitleMatch || isGenreMatch || isCreatorMatch) {
                let relevance = 0;
                if (isTitlePrefix) relevance += 100;
                else if (isTitleMatch) relevance += 70;
                if (isGenreMatch) relevance += 50;
                if (isCreatorMatch) relevance += 30;

                directMatches.push({ program, relevance });
                directMatchIds.add(program.id);

                if (isTitleMatch) {
                    programGenres.forEach((gid) => relatedGenreIds.add(gid));
                }
            }
        });

        directMatches.sort(
            (a, b) =>
                b.relevance - a.relevance ||
                (b.program.score || 0) - (a.program.score || 0)
        );

        // 3. Adjacent / similar titles sharing genres with direct matches
        const adjacentMatches = [];
        if (relatedGenreIds.size > 0) {
            programsList.forEach((program) => {
                if (directMatchIds.has(program.id)) return;

                const programGenres = Array.isArray(program.genres) ? program.genres : [];
                const sharedCount = programGenres.filter((gid) =>
                    relatedGenreIds.has(gid)
                ).length;

                if (sharedCount > 0) {
                    adjacentMatches.push({ program, sharedCount });
                }
            });

            adjacentMatches.sort(
                (a, b) =>
                    b.sharedCount - a.sharedCount ||
                    (b.program.score || 0) - (a.program.score || 0)
            );
        }

        return [
            ...directMatches.map((entry) => entry.program),
            ...adjacentMatches.map((entry) => entry.program),
        ];
    }, [debouncedQuery, programs, genres]);

    return {
        results,
        debouncedQuery,
        isDebouncing,
    };
}
