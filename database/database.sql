


CREATE DATABASE IF NOT EXISTS diu25_celebration;
USE diu25_celebration;


CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('alumni', 'student', 'faculty', 'ex_faculty', 'admin') NOT NULL,
  phone VARCHAR(30),
  student_id VARCHAR(50) DEFAULT NULL,
  faculty_id VARCHAR(50) DEFAULT NULL,       
  date_of_birth DATE DEFAULT NULL,           
  batch VARCHAR(50) DEFAULT NULL,            
  department VARCHAR(100) DEFAULT NULL,
  status ENUM('pending', 'paid', 'deleted') NOT NULL DEFAULT 'pending',
  approval_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  method ENUM('bkash', 'nagad', 'rocket', 'cash') NOT NULL,
  transaction_id VARCHAR(100) DEFAULT NULL,  -- required unless method = cash
  amount DECIMAL(10, 2) NOT NULL,
  status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
  verified_by INT DEFAULT NULL,              -- admin user id who verified cash payment
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL
);


CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  date DATE NOT NULL,
  time TIME NOT NULL,
  venue VARCHAR(150),
  audience ENUM('public', 'alumni', 'student', 'faculty', 'ex_faculty') NOT NULL DEFAULT 'public',
  highlight VARCHAR(255) DEFAULT NULL,       -- e.g. "Live performance by Chirkutt", "Best paper award"
  prize_amount DECIMAL(10, 2) DEFAULT NULL,  -- optional cash prize / award value
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS event_participants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  event_id INT NOT NULL,
  status ENUM('joined', 'cancelled') NOT NULL DEFAULT 'joined',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_event (user_id, event_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS event_passes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  unique_code VARCHAR(50) NOT NULL UNIQUE,
  pdf_path VARCHAR(255),
  issued_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);


CREATE TABLE IF NOT EXISTS fee_structure (
  role ENUM('alumni', 'student', 'faculty', 'ex_faculty') PRIMARY KEY,
  amount DECIMAL(10, 2) NOT NULL
);

INSERT INTO fee_structure (role, amount) VALUES
  ('student', 500.00),
  ('alumni', 1000.00),
  ('faculty', 800.00),
  ('ex_faculty', 800.00)
ON DUPLICATE KEY UPDATE amount = VALUES(amount);


-- Seed an admin user (password: Admin@123 -> replace hash after running bcrypt)

-- INSERT INTO users (name, email, password, role, status, approval_status)
-- VALUES ('System Admin', 'admin@diu.edu.bd', '<bcrypt_hash_here>', 'admin', 'paid', 'approved');

INSERT INTO events (title, description, date, time, venue, audience, highlight, prize_amount) VALUES
  ('Opening Ceremony', 'Grand opening of the 25 years celebration with cultural performances.', '2026-12-01', '10:00:00', 'DIU Central Auditorium', 'public', 'Flag hoisting & cultural showcase', NULL),
  ('DIU Gaming Arena', 'An e-sports tournament open to all — FIFA, Valorant, and PUBG Mobile brackets running all afternoon.', '2026-12-01', '13:00:00', 'DIU Indoor Games Complex', 'public', 'Winner takes the championship trophy', 15000.00),
  ('Tug of War & Treasure Hunt', 'Outdoor team games on the main field — form a squad and battle it out for jubilee glory.', '2026-12-01', '15:30:00', 'DIU Sports Ground', 'public', 'Team prize for each event', 8000.00),
  ('Silver Jubilee Concert', 'A star-studded night featuring one of Bangladesh''s most celebrated bands.', '2026-12-02', '20:00:00', 'DIU Main Ground', 'public', 'Live performance by Chirkutt', NULL),
  ('Alumni Reunion Meet', 'A gathering for all DIU alumni across batches.', '2026-12-02', '15:00:00', 'DIU Convocation Hall', 'alumni', 'Batch photo & networking mixer', NULL),
  ('Student Talent Showcase', 'Current students compete in music, dance, and short-film categories.', '2026-12-02', '17:00:00', 'DIU Open Air Theatre', 'student', 'Cash prize for winning act', 20000.00),
  ('Faculty Appreciation Dinner', 'A formal dinner honoring active faculty contributions over 25 years.', '2026-12-02', '19:00:00', 'DIU Faculty Lounge', 'faculty', 'Long-service recognition awards', NULL),
  ('Emeritus & Ex-Faculty Gathering', 'Reconnecting past faculty members with the university''s current chapter.', '2026-12-01', '16:00:00', 'DIU Senate Hall', 'ex_faculty', 'Legacy contribution honors', NULL),
  ('Closing Gala & Fireworks', 'Closing ceremony with award distribution and fireworks.', '2026-12-03', '19:00:00', 'DIU Main Ground', 'public', 'Grand fireworks finale', NULL);
