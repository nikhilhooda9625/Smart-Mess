import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [activeTab, setActiveTab] = useState('menu')
  const [selectedDay, setSelectedDay] = useState('monday')
  const [menu, setMenu] = useState([])
  const [slots, setSlots] = useState([])
  const [bookings, setBookings] = useState([])
  const [showBookingForm, setShowBookingForm] = useState(false)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [bookingForm, setBookingForm] = useState({
    studentName: '',
    studentId: ''
  })
  const [notification, setNotification] = useState(null)

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

  useEffect(() => {
    fetchMenu()
    fetchSlots()
  }, [])

  const fetchMenu = async () => {
    try {
      const response = await fetch('/api/menu')
      const data = await response.json()
      setMenu(data[selectedDay] || [])
    } catch (error) {
      console.error('Error fetching menu:', error)
    }
  }

  const fetchSlots = async () => {
    try {
      const response = await fetch('/api/slots')
      const data = await response.json()
      setSlots(data)
    } catch (error) {
      console.error('Error fetching slots:', error)
    }
  }

  const handleDayChange = (day) => {
    setSelectedDay(day)
    fetchMenuForDay(day)
  }

  const fetchMenuForDay = async (day) => {
    try {
      const response = await fetch(`/api/menu/${day}`)
      const data = await response.json()
      setMenu(data)
    } catch (error) {
      console.error('Error fetching menu:', error)
    }
  }

  const handleBookingClick = (slot) => {
    setSelectedSlot(slot)
    setShowBookingForm(true)
  }

  const handleBookingSubmit = async (e) => {
    e.preventDefault()
    
    if (!bookingForm.studentName || !bookingForm.studentId) {
      showNotification('Please fill in all fields', 'error')
      return
    }

    try {
      const response = await fetch('/api/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          slotId: selectedSlot.id,
          studentName: bookingForm.studentName,
          studentId: bookingForm.studentId,
          day: selectedDay
        })
      })

      const data = await response.json()
      
      if (data.success) {
        showNotification('Booking successful!', 'success')
        setShowBookingForm(false)
        setBookingForm({ studentName: '', studentId: '' })
        fetchSlots()
        fetchBookings()
      } else {
        showNotification(data.error || 'Booking failed', 'error')
      }
    } catch (error) {
      console.error('Error booking slot:', error)
      showNotification('Error booking slot', 'error')
    }
  }

  const fetchBookings = async () => {
    if (bookingForm.studentId) {
      try {
        const response = await fetch(`/api/bookings/${bookingForm.studentId}`)
        const data = await response.json()
        setBookings(data)
      } catch (error) {
        console.error('Error fetching bookings:', error)
      }
    }
  }

  const showNotification = (message, type) => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>SmartMess</h1>
        <p>Your Campus Dining Solution</p>
      </header>

      {notification && (
        <div className={`notification ${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="tabs">
        <button 
          className={activeTab === 'menu' ? 'active' : ''}
          onClick={() => setActiveTab('menu')}
        >
          View Menu
        </button>
        <button 
          className={activeTab === 'booking' ? 'active' : ''}
          onClick={() => setActiveTab('booking')}
        >
          Book Slot
        </button>
        <button 
          className={activeTab === 'mybookings' ? 'active' : ''}
          onClick={() => {
            setActiveTab('mybookings')
            fetchBookings()
          }}
        >
          My Bookings
        </button>
      </div>

      {activeTab === 'menu' && (
        <div className="menu-section">
          <div className="day-selector">
            <h3>Select Day:</h3>
            <div className="day-buttons">
              {days.map(day => (
                <button
                  key={day}
                  className={selectedDay === day ? 'active' : ''}
                  onClick={() => handleDayChange(day)}
                >
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="menu-grid">
            <h2>Menu for {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}</h2>
            {menu.length > 0 ? (
              <div className="menu-items">
                {menu.map(item => (
                  <div key={item.id} className="menu-item">
                    <div className="item-header">
                      <h3>{item.name}</h3>
                      <span className="price">₹{item.price}</span>
                    </div>
                    <p className="category">{item.category}</p>
                    <p className="description">{item.description}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>No menu items available for this day.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'booking' && (
        <div className="booking-section">
          <div className="day-selector">
            <h3>Select Day:</h3>
            <div className="day-buttons">
              {days.map(day => (
                <button
                  key={day}
                  className={selectedDay === day ? 'active' : ''}
                  onClick={() => handleDayChange(day)}
                >
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <h2>Available Time Slots for {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}</h2>
          <div className="slots-grid">
            {slots.map(slot => (
              <div key={slot.id} className="slot-card">
                <h3>{slot.time}</h3>
                <p>Available: {slot.capacity - slot.booked} / {slot.capacity}</p>
                <button
                  onClick={() => handleBookingClick(slot)}
                  disabled={slot.booked >= slot.capacity}
                  className={slot.booked >= slot.capacity ? 'disabled' : ''}
                >
                  {slot.booked >= slot.capacity ? 'Fully Booked' : 'Book Now'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'mybookings' && (
        <div className="my-bookings-section">
          <h2>My Bookings</h2>
          <div className="booking-input">
            <input
              type="text"
              placeholder="Enter your Student ID"
              value={bookingForm.studentId}
              onChange={(e) => setBookingForm({...bookingForm, studentId: e.target.value})}
            />
            <button onClick={fetchBookings}>View Bookings</button>
          </div>
          
          {bookings.length > 0 ? (
            <div className="bookings-list">
              {bookings.map(booking => (
                <div key={booking.id} className="booking-card">
                  <h3>{booking.day.charAt(0).toUpperCase() + booking.day.slice(1)}</h3>
                  <p><strong>Time:</strong> {booking.slotTime}</p>
                  <p><strong>Student:</strong> {booking.studentName}</p>
                  <p><strong>Student ID:</strong> {booking.studentId}</p>
                  <p className="booking-date">
                    <strong>Booked on:</strong> {new Date(booking.timestamp).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p>No bookings found. Enter your Student ID to view your bookings.</p>
          )}
        </div>
      )}

      {showBookingForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>Book Slot</h2>
            <p><strong>Time:</strong> {selectedSlot?.time}</p>
            <p><strong>Day:</strong> {selectedDay.charAt(0).toUpperCase() + selectedDay.slice(1)}</p>
            
            <form onSubmit={handleBookingSubmit}>
              <div className="form-group">
                <label>Student Name:</label>
                <input
                  type="text"
                  value={bookingForm.studentName}
                  onChange={(e) => setBookingForm({...bookingForm, studentName: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Student ID:</label>
                <input
                  type="text"
                  value={bookingForm.studentId}
                  onChange={(e) => setBookingForm({...bookingForm, studentId: e.target.value})}
                  required
                />
              </div>
              <div className="form-buttons">
                <button type="submit">Confirm Booking</button>
                <button type="button" onClick={() => setShowBookingForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default App