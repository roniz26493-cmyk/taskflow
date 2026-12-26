import { Link } from 'react-router-dom'

export function HomePage() {
    return (
        <section className="home">
            <h1>TaskFlow brings all your tasks together</h1>
            <p>Organize projects into boards, lists and cards. Keep track of who is doing what, and what comes next.</p>
            <Link to="/board" className="btn btn-primary btn-cta">Go to your boards</Link>
        </section>
    )
}
