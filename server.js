const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Sample menu data - daily/weekly menu
const menuData = {
  monday: [
    { id: 1, name: 'Vegetable Biryani', price: 80, category: 'Main Course', description: 'Aromatic rice with mixed vegetables' },
    { id: 2, name: 'Dal Tadka', price: 40, category: 'Side Dish', description: 'Lentils tempered with spices' },
    { id: 3, name: 'Mixed Vegetable Curry', price: 50, category: 'Side Dish', description: 'Seasonal vegetables in gravy' },
    { id: 4, name: 'Curd Rice', price: 30, category: 'Main Course', description: 'Rice mixed with yogurt' },
    { id: 5, name: 'Salad', price: 20, category: 'Starter', description: 'Fresh garden salad' }
  ],
  tuesday: [
    { id: 6, name: 'Chicken Biryani', price: 120, category: 'Main Course', description: 'Flavorful rice with tender chicken' },
    { id: 7, name: 'Butter Chicken', price: 100, category: 'Main Course', description: 'Chicken in rich tomato gravy' },
    { id: 8, name: 'Naan', price: 15, category: 'Bread', description: 'Soft Indian bread' },
    { id: 9, name: 'Raita', price: 25, category: 'Side Dish', description: 'Spiced yogurt' },
    { id: 10, name: 'Papad', price: 10, category: 'Starter', description: 'Crispy lentil wafer' }
  ],
  wednesday: [
    { id: 11, name: 'Egg Curry', price: 60, category: 'Main Course', description: 'Eggs in spiced gravy' },
    { id: 12, name: 'Rice', price: 30, category: 'Main Course', description: 'Steamed white rice' },
    { id: 13, name: 'Sambhar', price: 35, category: 'Side Dish', description: 'South Indian lentil stew' },
    { id: 14, name: 'Cucumber Salad', price: 15, category: 'Starter', description: 'Fresh cucumber with spices' },
    { id: 15, name: 'Pickle', price: 10, category: 'Side Dish', description: 'Homemade mixed pickle' }
  ],
  thursday: [
    { id: 16, name: 'Paneer Butter Masala', price: 90, category: 'Main Course', description: 'Cottage cheese in creamy gravy' },
    { id: 17, name: 'Roti', price: 10, category: 'Bread', description: 'Whole wheat flatbread' },
    { id: 18, name: 'Dal Makhani', price: 55, category: 'Side Dish', description: 'Creamy black lentils' },
    { id: 19, name: 'Jeera Rice', price: 35, category: 'Main Course', description: 'Cumin flavored rice' },
    { id: 20, name: 'Onion Salad', price: 15, category: 'Starter', description: 'Sliced onions with lemon' }
  ],
  friday: [
    { id: 21, name: 'Fish Curry', price: 110, category: 'Main Course', description: 'Fresh fish in coconut gravy' },
    { id: 22, name: 'Steamed Rice', price: 30, category: 'Main Course', description: 'Fluffy steamed rice' },
    { id: 23, name: 'Vegetable Stir Fry', price: 40, category: 'Side Dish', description: 'Mixed vegetables sautéed' },
    { id: 24, name: 'Tomato Soup', price: 25, category: 'Starter', description: 'Creamy tomato soup' },
    { id: 25, name: 'Fried Rice', price: 70, category: 'Main Course', description: 'Indo-Chinese style fried rice' }
  ],
  saturday: [
    { id: 26, name: 'Chole Bhature', price: 60, category: 'Main Course', description: 'Spiced chickpeas with fried bread' },
    { id: 27, name: 'Samosa', price: 15, category: 'Starter', description: 'Crispy potato pastry' },
    { id: 28, name: 'Aloo Paratha', price: 40, category: 'Main Course', description: 'Stuffed potato bread' },
    { id: 29, name: 'Curd', price: 20, category: 'Side Dish', description: 'Fresh yogurt' },
    { id: 30, name: 'Pickles', price: 10, category: 'Side Dish', description: 'Assorted pickles' }
  ],
  sunday: [
    { id: 31, name: 'Special Thali', price: 150, category: 'Main Course', description: 'Complete meal with multiple dishes' },
    { id: 32, name: 'Sweet Dish', price: 40, category: 'Dessert', description: 'Seasonal sweet' },
    { id: 33, name: 'Rice', price: 30, category: 'Main Course', description: 'Steamed rice' },
    { id: 34, name: 'Dal', price: 35, category: 'Side Dish', description: 'Simple lentil curry' },
    { id: 35, name: 'Salad', price: 20, category: 'Starter', description: 'Mixed fresh salad' }
  ]
};

// Available time slots
const timeSlots = [
  { id: 1, time: '08:00 - 09:00', capacity: 50, booked: 0 },
  { id: 2, time: '09:00 - 10:00', capacity: 50, booked: 0 },
  { id: 3, time: '12:00 - 13:00', capacity: 50, booked: 0 },
  { id: 4, time: '13:00 - 14:00', capacity: 50, booked: 0 },
  { id: 5, time: '18:00 - 19:00', capacity: 50, booked: 0 },
  { id: 6, time: '19:00 - 20:00', capacity: 50, booked: 0 },
  { id: 7, time: '20:00 - 21:00', capacity: 50, booked: 0 }
];

// Store bookings in memory (in production, use a database)
let bookings = [];

// Get menu for a specific day
app.get('/api/menu/:day', (req, res) => {
  const day = req.params.day.toLowerCase();
  if (menuData[day]) {
    res.json(menuData[day]);
  } else {
    res.status(404).json({ error: 'Menu not found for this day' });
  }
});

// Get all menu data
app.get('/api/menu', (req, res) => {
  res.json(menuData);
});

// Get available time slots
app.get('/api/slots', (req, res) => {
  res.json(timeSlots);
});

// Book a slot
app.post('/api/book', (req, res) => {
  const { slotId, studentName, studentId, day } = req.body;
  
  const slot = timeSlots.find(s => s.id === slotId);
  if (!slot) {
    return res.status(404).json({ error: 'Slot not found' });
  }
  
  if (slot.booked >= slot.capacity) {
    return res.status(400).json({ error: 'Slot is fully booked' });
  }
  
  // Check if student already booked for this day
  const existingBooking = bookings.find(
    b => b.studentId === studentId && b.day === day
  );
  if (existingBooking) {
    return res.status(400).json({ error: 'You already have a booking for this day' });
  }
  
  // Create booking
  const booking = {
    id: bookings.length + 1,
    slotId,
    slotTime: slot.time,
    studentName,
    studentId,
    day,
    timestamp: new Date().toISOString()
  };
  
  bookings.push(booking);
  slot.booked++;
  
  res.json({ success: true, booking });
});

// Get all bookings
app.get('/api/bookings', (req, res) => {
  res.json(bookings);
});

// Get booking by student ID
app.get('/api/bookings/:studentId', (req, res) => {
  const studentBookings = bookings.filter(b => b.studentId === req.params.studentId);
  res.json(studentBookings);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});