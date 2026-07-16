import RegisterForm from "../../components/common/RegisterForm";
import authService from "../../services/authService";

const RegisterOrganizerPage = () => {
  return (
    <RegisterForm
      title="Start organizing events"
      subtitle="Register as an organizer to create events and manage check-ins."
      requireDepartment={true}
      onRegister={authService.registerOrganizer}
      loginPath="/login"
    />
  );
};

export default RegisterOrganizerPage;
