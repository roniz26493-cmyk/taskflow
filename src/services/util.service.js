export function makeId(length = 6) {
    var txt = ''
    var possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

    for (var i = 0; i < length; i++) {
        txt += possible.charAt(Math.floor(Math.random() * possible.length))
    }

    return txt
}

export function makeLorem(size = 100) {
    var words = ['The sky', 'above', 'the port', 'was', 'the color of television', 'tuned', 'to', 'a dead channel', '.', 'All', 'this happened', 'more or less', '.', 'I', 'had', 'the story', 'bit by bit', 'from various people', 'and', 'as generally', 'happens', 'in such cases', 'each time', 'it', 'was', 'a different story', '.', 'It', 'was', 'a pleasure', 'to', 'burn']
    var txt = ''
    while (size > 0) {
        size--
        txt += words[Math.floor(Math.random() * words.length)] + ' '
    }
    return txt
}

export function getRandomIntInclusive(min, max) {
    min = Math.ceil(min)
    max = Math.floor(max)
    return Math.floor(Math.random() * (max - min + 1)) + min //The maximum is inclusive and the minimum is inclusive 
}


export function randomPastTime() {
    const HOUR = 1000 * 60 * 60
    const WEEK = 1000 * 60 * 60 * 24 * 7

    const pastTime = getRandomIntInclusive(HOUR, WEEK)
    return Date.now() - pastTime
}

export function debounce(func, timeout = 300) {
    let timer
    return (...args) => {
        clearTimeout(timer)
        timer = setTimeout(() => { func.apply(this, args) }, timeout)
    }
}

export function saveToStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value))
}

export function loadFromStorage(key) {
    const data = localStorage.getItem(key)
    return (data) ? JSON.parse(data) : undefined
}

// "Roni Zabatani" -> "RZ"
export function getInitials(fullname = '') {
    var words = fullname.trim().split(' ').filter(word => word)
    var initials = words.slice(0, 2).map(word => word[0].toUpperCase())
    return initials.join('')
}

// "2027-01-05" -> "Jan 5"
export function formatShortDate(dateStr) {
    if (!dateStr) return ''
    var date = new Date(dateStr + 'T00:00:00')
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// Status of a card's due date: 'complete', 'overdue', 'soon' (within 24 hours) or ''.
// A date counts as due at the end of that day.
export function getDueStatus(dueDate, isComplete) {
    if (!dueDate) return ''
    if (isComplete) return 'complete'
    var dueTime = new Date(dueDate + 'T23:59:59').getTime()
    var now = Date.now()
    if (dueTime < now) return 'overdue'
    if (dueTime - now < 24 * 60 * 60 * 1000) return 'soon'
    return ''
}

// Done and total checklist items of a card, e.g. { done: 2, total: 3 }
export function getChecklistCounts(checklists = []) {
    var counts = { done: 0, total: 0 }
    checklists.forEach(checklist => {
        // Older or partial data may miss todos
        var todos = checklist.todos || []
        todos.forEach(todo => {
            counts.total++
            if (todo.isDone) counts.done++
        })
    })
    return counts
}

// Trello's current label colors. Older saved boards use the old Trello colors
// or color names, so they are shown with the matching new color.
var LABEL_COLORS = {
    '#61bd4f': '#4bce97', green: '#4bce97',
    '#f2d600': '#f5cd47', yellow: '#f5cd47',
    '#ff9f1a': '#fea362', orange: '#fea362',
    '#eb5a46': '#f87168', red: '#f87168',
    '#c377e0': '#9f8fef', purple: '#9f8fef',
    '#0079bf': '#579dff', blue: '#579dff',
    '#00c2e0': '#6cc3e0', sky: '#6cc3e0',
    '#51e898': '#94c748', lime: '#94c748',
    '#ff78cb': '#e774bb', pink: '#e774bb',
    '#344563': '#8590a2', black: '#8590a2',
}

export function getLabelColor(color = '') {
    return LABEL_COLORS[color.toLowerCase()] || color
}

export function getLabelColors() {
    return ['#4bce97', '#f5cd47', '#fea362', '#f87168', '#9f8fef', '#579dff', '#6cc3e0', '#94c748', '#e774bb', '#8590a2']
}

// Only web links can be attached (no "javascript:" or other URLs)
export function isValidUrl(url) {
  return /^https?:\/\/[^\s]+$/i.test(url)
}

// Guess from the address if the link is an image
export function isImageUrl(url) {
  return /\.(png|jpe?g|gif|webp|svg|avif)(\?.*)?$/i.test(url) || /^https:\/\/picsum\.photos\//i.test(url)
}

// "https://www.example.com/docs/page" -> "www.example.com/docs/page"
export function getLinkName(url) {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '').slice(0, 80)
}
