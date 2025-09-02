import React, { createContext, useState, useContext, ReactNode } from 'react';
import { Event } from '@/types/Event';
import { MOCK_EVENTS } from '@/data/mockData';

interface EventsContextType {
  events: Event[];
  addEvent: (event: Event) => void;
  updateEvent: (id: string, event: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
}

const EventsContext = createContext<EventsContextType | undefined>(undefined);

export function EventsProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<Event[]>(MOCK_EVENTS);
  
  const addEvent = (event: Event) => {
    console.log('Adding event to context:', event.id);
    setEvents(prevEvents => [event, ...prevEvents]);
    console.log('Events after adding:', [event, ...events].map(e => ({ id: e.id, title: e.title })));
  };
  
  const updateEvent = (id: string, updatedEvent: Partial<Event>) => {
    setEvents(prevEvents => 
      prevEvents.map(event => 
        event.id === id ? { ...event, ...updatedEvent } : event
      )
    );
  };
  
  const deleteEvent = (id: string) => {
    setEvents(prevEvents => prevEvents.filter(event => event.id !== id));
  };
  
  return (
    <EventsContext.Provider
      value={{
        events,
        addEvent,
        updateEvent,
        deleteEvent,
      }}
    >
      {children}
    </EventsContext.Provider>
  );
}

export function useEvents() {
  const context = useContext(EventsContext);
  if (context === undefined) {
    throw new Error('useEvents must be used within an EventsProvider');
  }
  return context;
}