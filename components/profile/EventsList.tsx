import React from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Link } from 'expo-router';

import { Event } from '@/types/Event';
import EventListItem from '@/components/events/EventListItem';

interface EventsListProps {
  events: Event[];
}

export default function EventsList({ events }: EventsListProps) {
  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
    >
      {events.map((event) => (
        <Link href={`/event/${event.id}`} key={event.id} asChild>
          <EventListItem event={event} />
        </Link>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});