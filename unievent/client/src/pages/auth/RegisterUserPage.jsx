import RegisterForm from "../../components/common/RegisterForm";
import authService from "../../services/authService";

const RegisterUserPage = () => {
  return (
    <RegisterForm
      title="Create your account"
      subtitle="Sign up to browse and register for university events."
      requireDepartment={false}
      onRegister={authService.registerUser}
      loginPath="/login"
    />
  );
};

export default RegisterUserPage;
