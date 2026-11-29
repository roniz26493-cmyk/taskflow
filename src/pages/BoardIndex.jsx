import { useEffect } from "react";
import { useSelector } from "react-redux";

import { loadBoards, addTask } from "../store/actions/board.actions";

export function BoardIndex() {
  const boards = useSelector((storeState) => storeState.boardModule.boards);

  useEffect(() => {
    loadBoards();
  }, []);

  return (
    <section className="board-index">
      <h2>Boards</h2>
      <ul>
        {boards.map((board) => (
          <li key={board._id}>
            {board.title}
            <span> ({board.groups[0].tasks.length} tasks in first group)</span>
            <button
              onClick={() => addTask(board._id, board.groups[0].id, "New task")}
            >
              Test add task
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
