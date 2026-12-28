import { Link, NavLink } from "react-router-dom";
import { useMatch, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { showErrorMsg, showSuccessMsg } from "../services/event-bus.service";
import { logout } from "../store/actions/user.actions";
import { IconBoard } from "./Icons";
import { MemberAvatar } from "./MemberAvatar";

export function AppHeader() {
  const user = useSelector((storeState) => storeState.userModule.user);
  var board = useSelector((storeState) => storeState.boardModule.board);
  const navigate = useNavigate();
  var boardMatch = useMatch("/board/:boardId/*");

  async function onLogout() {
    try {
      await logout();
      navigate("/");
      showSuccessMsg(`Bye now`);
    } catch (err) {
      showErrorMsg("Cannot logout");
    }
  }

  // On a board page the header takes a darker shade of the board color, like Trello
  var isOnBoard = boardMatch && board && board._id === boardMatch.params.boardId;
  var style = isOnBoard ? { backgroundColor: board.style?.backgroundColor || "var(--board-default-bg)" } : null;

  return (
    <header className={"app-header full" + (isOnBoard ? " on-board" : "")} style={style}>
      <nav>
        <Link to="/" className="logo" aria-label="TaskFlow home">
          <IconBoard size={20} /> <span>TaskFlow</span>
        </Link>
        <NavLink to="board" end className="nav-link">Boards</NavLink>

        <div className="header-user">
          {!user && (
            <>
              <NavLink to="auth/login" className="nav-link">Log in</NavLink>
              <Link to="auth/signup" className="btn btn-primary btn-signup">Sign up</Link>
            </>
          )}
          {user && (
            <>
              <button className="btn btn-subtle btn-logout" onClick={onLogout}>Log out</button>
              <Link to={`user/${user._id}`} className="user-link" title={user.fullname} aria-label="Your profile">
                <MemberAvatar member={user} />
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
