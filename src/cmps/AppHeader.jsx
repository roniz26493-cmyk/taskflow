import { Link, NavLink } from "react-router-dom";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { showErrorMsg, showSuccessMsg } from "../services/event-bus.service";
import { logout } from "../store/actions/user.actions";
import { IconBoard } from "./Icons";
import { MemberAvatar } from "./MemberAvatar";

export function AppHeader() {
  const user = useSelector((storeState) => storeState.userModule.user);
  const navigate = useNavigate();

  async function onLogout() {
    try {
      await logout();
      navigate("/");
      showSuccessMsg(`Bye now`);
    } catch (err) {
      showErrorMsg("Cannot logout");
    }
  }

  return (
    <header className="app-header full">
      <nav>
        <Link to="/" className="logo">
          <IconBoard /> TaskFlow
        </Link>
        <NavLink to="board" end>Boards</NavLink>
        {!user && (
          <NavLink to="auth/login" className="login-link">
            Log in
          </NavLink>
        )}
        {user && (
          <div className="user-info">
            <Link to={`user/${user._id}`} className="user-link">
              <MemberAvatar member={user} />
              {user.fullname}
            </Link>
            <button className="btn btn-subtle" onClick={onLogout}>Log out</button>
          </div>
        )}
      </nav>
    </header>
  );
}
