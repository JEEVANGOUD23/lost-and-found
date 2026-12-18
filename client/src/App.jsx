import { useState } from 'react'
import './App.css'

const items = [
  {
    id: 1,
    name: 'Student ID Card',
    category: 'ID Cards',
    location: 'Library',
    date: '18 Dec 2026',
    status: 'Lost',
    emoji: '🪪'
  },
  {
    id: 2,
    name: 'Black Backpack',
    category: 'Bags',
    location: 'Canteen',
    date: '17 Dec 2026',
    status: 'Found',
    emoji: '🎒'
  },
  {
    id: 3,
    name: 'Water Bottle',
    category: 'Accessories',
    location: 'Classroom',
    date: '16 Dec 2026',
    status: 'Lost',
    emoji: '🧴'
  },
  {
    id: 4,
    name: 'Scientific Calculator',
    category: 'Electronics',
    location: 'Exam Hall',
    date: '15 Dec 2026',
    status: 'Found',
    emoji: '🧮'
  }
]

function App() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || item.status === filter

    return matchesSearch && matchesFilter
  })

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">🔎 CampusFind</div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#items">Browse Items</a>
          <a href="#about">About</a>
        </div>

        <button className="login-btn">Login</button>
      </nav>

      <section className="hero" id="home">
        <p className="tagline">YOUR CAMPUS LOST & FOUND PLATFORM</p>

        <h1>
          Lost Something?
          <br />
          <span>Let's Find It Together.</span>
        </h1>

        <p className="hero-text">
          A simple way for students to report lost belongings
          and reconnect with their missing items.
        </p>

        <div className="hero-buttons">
          <button className="lost-btn">Report Lost Item</button>
          <button className="found-btn">Report Found Item</button>
        </div>
      </section>

      <section className="items-section" id="items">
        <div className="section-heading">
          <div>
            <p className="tagline">CAMPUS COMMUNITY</p>
            <h2>Recently Reported Items</h2>
          </div>
        </div>

        <div className="search-filter">
          <input
            type="text"
            placeholder="Search item or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Items</option>
            <option value="Lost">Lost Items</option>
            <option value="Found">Found Items</option>
          </select>
        </div>

        <div className="items-grid">
          {filteredItems.length > 0 ? (
            filteredItems.map((item) => (
              <div className="item-card" key={item.id}>
                <div className="item-image">{item.emoji}</div>

                <div className="item-details">
                  <span className={`status ${item.status.toLowerCase()}`}>
                    {item.status}
                  </span>

                  <h3>{item.name}</h3>
                  <p>Category: {item.category}</p>
                  <p>Location: {item.location}</p>
                  <p>Date: {item.date}</p>

                  <button className="details-btn">
                    View Details
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="no-items">No matching items found.</p>
          )}
        </div>
      </section>

      <footer id="about">
        <h3>🔎 CampusFind</h3>
        <p>Helping students reconnect with their belongings.</p>
        <p>© 2026 Campus Lost & Found Management System</p>
      </footer>
    </div>
  )
}

export default App