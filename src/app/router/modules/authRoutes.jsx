import Login from "../../../components/Login.jsx";
import Signup from "../../../components/Signup.jsx";
import Profile from "../../../components/Profile.jsx";
import { ROUTES } from "../paths.js";

const authRoutes = [
  { path: ROUTES.login, element: <Login /> },
  { path: ROUTES.signup, element: <Signup /> },
  { path: ROUTES.profile, element: <Profile /> },
];

export default authRoutes;
