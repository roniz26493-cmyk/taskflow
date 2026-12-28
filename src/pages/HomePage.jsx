import { Link } from 'react-router-dom'
import { useSelector } from 'react-redux'

export function HomePage() {
    var user = useSelector(storeState => storeState.userModule.user)

    return (
        <section className="home full">
            <div className="home-hero">
                <div className="home-text">
                    <h1>TaskFlow brings all your tasks, teammates, and tools together</h1>
                    <p>Keep everything in the same place, even if your team isn&apos;t. Plan projects in boards, lists and cards.</p>
                    <div className="home-actions">
                        {!user && <Link to="/auth/signup" className="btn btn-primary">Sign up - it&apos;s free!</Link>}
                        <Link to="/board" className={'btn ' + (user ? 'btn-primary' : 'btn-subtle')}>Go to your boards</Link>
                    </div>
                </div>

                {/* A small picture of a board, drawn with HTML */}
                <div className="home-board" aria-hidden="true">
                    <div className="home-list">
                        <span className="home-list-title">To do</span>
                        <span className="home-card"><i className="home-label green" />Plan the sprint</span>
                        <span className="home-card"><i className="home-label orange" />Design the board page</span>
                    </div>
                    <div className="home-list">
                        <span className="home-list-title">Doing</span>
                        <span className="home-card home-card-cover">Mobile layout</span>
                        <span className="home-card"><i className="home-label blue" />Connect the API</span>
                    </div>
                    <div className="home-list">
                        <span className="home-list-title">Done</span>
                        <span className="home-card"><i className="home-label purple" />Data model</span>
                    </div>
                </div>
            </div>
        </section>
    )
}
