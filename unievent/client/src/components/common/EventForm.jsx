import { useState } from "react";
import { useForm } from "react-hook-form";
import { ImagePlus, X } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Card from "../ui/Card";

/**
 * Shared form for creating and editing events. Builds a FormData payload
 * (multipart) so the image file can be uploaded alongside the text fields,
 * matching the backend's multer-based upload middleware.
 *
 * defaultValues (optional) pre-fills the form for edit mode.
 * existingImageUrl (optional) shows the current image with an edit-mode preview.
 */
const EventForm = ({ defaultValues, existingImageUrl, onSubmit, submitLabel = "Submit" }) => {
  const [imagePreview, setImagePreview] = useState(existingImageUrl || null);
  const [imageFile, setImageFile] = useState(null);
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues });

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const submitHandler = async (formValues) => {
    setServerError("");
    try {
      const formData = new FormData();
      formData.append("title", formValues.title);
      formData.append("description", formValues.description);
      formData.append("venue", formValues.venue);
      formData.append("date", formValues.date);
      formData.append("time", formValues.time);
      if (imageFile) {
        formData.append("image", imageFile);
      }
      await onSubmit(formData);
    } catch (error) {
      setServerError(error.message);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <form onSubmit={handleSubmit(submitHandler)} className="space-y-5" noValidate>
        {/* Image upload */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Event Image</label>
          {imagePreview ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border">
              <img src={imagePreview} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={clearImage}
                className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-soft hover:bg-white"
                aria-label="Remove image"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <label className="flex aspect-[16/9] w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-surface text-slate-500 hover:bg-primary-50/50">
              <ImagePlus className="h-8 w-8" aria-hidden="true" />
              <span className="text-sm font-medium">Click to upload an image</span>
              <span className="text-xs">JPG, PNG, or WEBP - up to 5MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        <Input
          id="title"
          label="Event Title"
          placeholder="Annual Tech Symposium"
          error={errors.title?.message}
          {...register("title", {
            required: "Title is required",
            minLength: { value: 3, message: "Must be at least 3 characters" },
          })}
        />

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-ink">
            Description
          </label>
          <textarea
            id="description"
            rows={5}
            placeholder="Tell attendees what this event is about…"
            className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 ${
              errors.description ? "border-red-400" : "border-border"
            }`}
            {...register("description", {
              required: "Description is required",
              minLength: { value: 10, message: "Must be at least 10 characters" },
            })}
          />
          {errors.description && (
            <p className="mt-1.5 text-sm text-red-600">{errors.description.message}</p>
          )}
        </div>

        <Input
          id="venue"
          label="Venue"
          placeholder="Main Auditorium, Building A"
          error={errors.venue?.message}
          {...register("venue", { required: "Venue is required" })}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="date"
            type="date"
            label="Date"
            error={errors.date?.message}
            {...register("date", { required: "Date is required" })}
          />
          <Input
            id="time"
            type="time"
            label="Time"
            error={errors.time?.message}
            {...register("time", { required: "Time is required" })}
          />
        </div>

        {serverError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p>
        )}

        <Button type="submit" isLoading={isSubmitting} className="w-full">
          {submitLabel}
        </Button>
      </form>
    </Card>
  );
};

export default EventForm;
