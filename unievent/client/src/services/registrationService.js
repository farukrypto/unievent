import apiClient from "./apiClient";

const registrationService = {
  registerForEvent: async (eventId) => {
    const { data } = await apiClient.post(`/registrations/${eventId}`);
    return data;
  },

  getTicketById: async (registrationId) => {
    const { data } = await apiClient.get(`/registrations/ticket/${registrationId}`);
    return data;
  },

  getMyTickets: async () => {
    const { data } = await apiClient.get("/registrations/my-tickets");
    return data;
  },

  getEventAttendees: async (eventId) => {
    const { data } = await apiClient.get(`/registrations/${eventId}/attendees`);
    return data;
  },

  // qrCode is the raw UUID string decoded from the scanned QR image
  scanTicket: async (qrCode) => {
    const { data } = await apiClient.post("/registrations/scan", { qrCode });
    return data;
  },
};

export default registrationService;
