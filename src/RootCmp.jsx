import { Routes, Route, useMatch } from "react-router";

import { HomePage } from "./pages/HomePage";
import { BoardIndex } from "./pages/BoardIndex.jsx";
import { BoardDetails } from "./pages/BoardDetails.jsx";
import { TaskDetails } from "./cmps/TaskDetails.jsx";
import { UserDetails } from "./pages/UserDetails";

import { AppHeader } from "./cmps/AppHeader";
import { AppFooter } from "./cmps/AppFooter";
import { UserMsg } from "./cmps/UserMsg.jsx";
import { LoginSignup, Login, Signup } from "./pages/LoginSignup.jsx";

export function RootCmp() {
  // The board page uses the full screen width (no side gutters)
  var isBoardPage = useMatch("/board/:boardId/*");
  var isHomePage = useMatch("/");

  return (
    <div className="main-container">
      <AppHeader />
      <UserMsg />

      <main className={isBoardPage || isHomePage ? "full" : ""}>
        <Routes>
          <Route path="" element={<HomePage />} />

          <Route path="board" element={<BoardIndex />} />
          <Route path="board/:boardId" element={<BoardDetails />}>
            <Route path=":groupId/:taskId" element={<TaskDetails />} />
          </Route>
          <Route path="user/:id" element={<UserDetails />} />
          <Route path="auth" element={<LoginSignup />}>
            <Route path="login" element={<Login />} />
            <Route path="signup" element={<Signup />} />
          </Route>
        </Routes>
      </main>
      {!isBoardPage && <AppFooter />}
    </div>
  );
}
