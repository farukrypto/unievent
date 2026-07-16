import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import EventForm from "../../components/common/EventForm";
import eventService from "../../services/eventService";

/**
 * Converts an ISO date string to the yyyy-MM-dd format required by
 * <input type="date">, in local time so the displayed date doesn't
 * shift a day due to UTC conversion.
 */
const toDateInputValue = (isoString) => {
  const d = new Date(isoString);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const EditEventPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        const { data } = await eventService.getEventById(id);
        if (isMounted) setEvent(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleUpdate = async (formData) => {
    const result = await eventService.updateEvent(id, formData);
    toast.success(result.message || "Event updated successfully.");
    navigate(`/organizer/events/${id}`);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="px-4 py-8 sm:px-8">
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error || "Event not found."}
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
      <h1 className="text-2xl font-bold text-ink">Edit Event</h1>
      <p className="mt-1 text-slate-600">Update the details for &quot;{event.title}&quot;.</p>

      <div className="mt-6">
        <EventForm
          defaultValues={{
            title: event.title,
            description: event.description,
            venue: event.venue,
            date: toDateInputValue(event.date),
            time: event.time,
          }}
          existingImageUrl={event.image}
          onSubmit={handleUpdate}
          submitLabel="Save Changes"
        />
      </div>
    </div>
  );
};

export default EditEventPage;
