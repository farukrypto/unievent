import { useEffect, useState, useCallback } from "react";
import eventService from "../services/eventService";

/**
 * Fetches events matching the given params ({ past, search }) and
 * exposes { events, isLoading, error, refetch }.
 * Re-fetches whenever params change (e.g. search input updates).
 */
export const useEvents = (params = {}) => {
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Stringify to keep the effect dependency stable across renders
  const paramsKey = JSON.stringify(params);

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const { data } = await eventService.getEvents(params);
      setEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramsKey]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return { events, isLoading, error, refetch: fetchEvents };
};
