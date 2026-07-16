import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import EventForm from "../../components/common/EventForm";
import eventService from "../../services/eventService";

const CreateEventPage = () => {
  const navigate = useNavigate();

  const handleCreate = async (formData) => {
    const result = await eventService.createEvent(formData);
    toast.success(result.message || "Event created successfully.");
    navigate(`/organizer/events/${result.data._id}`);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-bold text-ink">Create Event</h1>
      <p className="mt-1 text-slate-600">Fill in the details below to publish a new event.</p>

      <div className="mt-6">
        <EventForm onSubmit={handleCreate} submitLabel="Create Event" />
      </div>
    </div>
  );
};

export default CreateEventPage;
