import { useSelector } from 'react-redux'

export function AppFooter() {
	const count = useSelector(storeState => storeState.userModule.count)

	return (
		<footer className="app-footer full">
			<p>Coffeerights &copy; ☕ </p>
			<p>Count: {count}</p>
            
            {import.meta.env.VITE_REMOTE === 'true' ?
                <span className="remote-services">Remote Services</span> :
                <span className="local-services">Local Services</span>}
		</footer>
	)
}