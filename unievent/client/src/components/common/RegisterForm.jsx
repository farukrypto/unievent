import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Card from "../ui/Card";

/**
 * Shared form for both /register (user) and /organizer/register (organizer).
 * The only structural difference between the two flows is:
 *   - organizer registration additionally collects "department"
 *   - each posts to a different auth service function
 * so this component takes those as props rather than duplicating the form twice.
 */
const RegisterForm = ({
  title,
  subtitle,
  requireDepartment,
  onRegister,
  loginPath = "/login",
}) => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (formData) => {
    setServerError("");
    try {
      // eslint-disable-next-line no-unused-vars
      const { confirmPassword, ...payload } = formData;
      const result = await onRegister(payload);
      toast.success(result.message || "Account created successfully.");
      navigate("/check-email", { state: { email: payload.email } });
    } catch (error) {
      setServerError(error.message);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <Card className="w-full max-w-md">
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        <p className="mt-1 text-sm text-slate-600">{subtitle}</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <Input
            id="fullName"
            label="Full name"
            placeholder="Jane Doe"
            error={errors.fullName?.message}
            {...register("fullName", {
              required: "Full name is required",
              minLength: { value: 2, message: "Must be at least 2 characters" },
            })}
          />

          <Input
            id="email"
            type="email"
            label="Email address"
            placeholder="you@university.edu"
            error={errors.email?.message}
            {...register("email", {
              required: "Email is required",
              pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a valid email" },
            })}
          />

          <Input
            id="phone"
            type="tel"
            label="Phone number"
            placeholder="+1 555 123 4567"
            error={errors.phone?.message}
            {...register("phone", {
              required: "Phone number is required",
              minLength: { value: 6, message: "Enter a valid phone number" },
            })}
          />

          {requireDepartment && (
            <Input
              id="department"
              label="Department"
              placeholder="Computer Science"
              error={errors.department?.message}
              {...register("department", {
                required: "Department is required",
                minLength: { value: 2, message: "Enter a valid department" },
              })}
            />
          )}

          <Input
            id="password"
            type="password"
            label="Password"
            placeholder="At least 8 characters"
            error={errors.password?.message}
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "Must be at least 8 characters" },
            })}
          />

          <Input
            id="confirmPassword"
            type="password"
            label="Confirm password"
            placeholder="Re-enter your password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (value) => value === password || "Passwords do not match",
            })}
          />

          {serverError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {serverError}
            </p>
          )}

          <Button type="submit" isLoading={isSubmitting} className="w-full">
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to={loginPath} className="font-semibold text-primary-600 hover:underline">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
};

export default RegisterForm;
