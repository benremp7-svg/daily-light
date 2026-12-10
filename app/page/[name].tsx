import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { DayPage, GratitudePage, LettersPage, SearchPage } from '../../src/features/pages/journalPages';
import { PrayersPage } from '../../src/features/pages/faithPages';
import { BadgesPage, GoalPage, HelpPage, SportsPage } from '../../src/features/pages/youPages';
import { SettingsPage } from '../../src/features/pages/settingsPage';
import { BooksPage, LibraryPage, PeoplePage, VideosPage } from '../../src/features/pages/growthPages';

/** One route for all the secondary pages. */
export default function Page() {
  const { name, date, id, finish } = useLocalSearchParams<{ name: string; date?: string; id?: string; finish?: string }>();
  switch (name) {
    case 'gratitude': return <GratitudePage />;
    case 'letters': return <LettersPage />;
    case 'search': return <SearchPage />;
    case 'day': return <DayPage date={date ?? ''} />;
    case 'prayers': return <PrayersPage />;
    case 'goal': return <GoalPage id={id ?? 'new'} />;
    case 'sports': return <SportsPage />;
    case 'badges': return <BadgesPage />;
    case 'help': return <HelpPage />;
    case 'library': return <LibraryPage />;
    case 'books': return <BooksPage finish={finish} />;
    case 'videos': return <VideosPage />;
    case 'people': return <PeoplePage />;
    default: return <SettingsPage />;
  }
}
