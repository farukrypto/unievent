import apiClient from "./apiClient";

const eventService = {
  // Public: browse events. params can include { past: true, search: "keyword" }
  getEvents: async (params = {}) => {
    const { data } = await apiClient.get("/events", { params });
    return data;
  },

  getEventById: async (id) => {
    const { data } = await apiClient.get(`/events/${id}`);
    return data;
  },

  // Organizer: create/update accept FormData so the image file can be attached
  createEvent: async (formData) => {
    const { data } = await apiClient.post("/events", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  updateEvent: async (id, formData) => {
    const { data } = await apiClient.put(`/events/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  deleteEvent: async (id) => {
    const { data } = await apiClient.delete(`/events/${id}`);
    return data;
  },

  getMyEvents: async () => {
    const { data } = await apiClient.get("/events/organizer/mine");
    return data;
  },

  getEventStats: async (id) => {
    const { data } = await apiClient.get(`/events/${id}/stats`);
    return data;
  },

  getOrganizerDashboardSummary: async () => {
    const { data } = await apiClient.get("/events/organizer/dashboard-summary");
    return data;
  },
};

export default eventService;
