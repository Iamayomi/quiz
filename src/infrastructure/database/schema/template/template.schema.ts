// CREATE TABLE notification_templates (
//   id UUID PRIMARY KEY,
//   name VARCHAR(100) NOT NULL,        -- e.g., new_reply, exam_reminder
//   channel VARCHAR(20) NOT NULL,      -- email | push | in_app
//   type VARCHAR(50) NOT NULL,         -- e.g., activity, security, reminder
//   title TEXT,                         -- for push or in-app banners
//   subject TEXT,                       -- for email
//   body TEXT NOT NULL,                 -- message content
//   cta_text VARCHAR(100),              -- optional button text
//   cta_url TEXT,                        -- optional button URL
//   variables JSONB,                    -- ["name", "thread_title", "exam_date"]
//   created_at TIMESTAMP DEFAULT NOW(),
//   updated_at TIMESTAMP DEFAULT NOW()
// );

// CREATE TABLE notifications (
//   id UUID PRIMARY KEY,
//   user_id UUID NOT NULL,              -- recipient
//   template_id UUID,                    -- optional reference
//   channel VARCHAR(20),                 -- email | push | in_app
//   title TEXT,                          -- resolved title
//   body TEXT,                           -- resolved content
//   status VARCHAR(20) DEFAULT 'pending', -- pending | sent | failed
//   is_read BOOLEAN DEFAULT FALSE,       -- for in-app notifications
//   metadata JSONB,                      -- extra info (e.g., threadId, examId)
//   created_at TIMESTAMP DEFAULT NOW(),
//   updated_at TIMESTAMP DEFAULT NOW()
// );

// CREATE TABLE user_notification_settings (
//   user_id UUID PRIMARY KEY,
//   email_enabled BOOLEAN DEFAULT TRUE,
//   push_enabled BOOLEAN DEFAULT TRUE,
//   in_app_enabled BOOLEAN DEFAULT TRUE,
//     -- Quiet hours
//   quiet_hours_enabled BOOLEAN DEFAULT FALSE,
//   quiet_hours_start TIME,   -- e.g. '22:00'
//   quiet_hours_end TIME,     -- e.g. '07:00'
//   digest_frequency VARCHAR(20) DEFAULT 'weekly',  -- daily, weekly, off
//   module_preferences JSONB DEFAULT '{}',         -- {"forum": true, "exams": true, "ai_assistant": false}
//   updated_at TIMESTAMP DEFAULT NOW()
// );

// use push for notification for forum thread updates, comments, and mentions.
// use email for security alerts, account activity, and important announcements,.
// use in-app banners for real-time updates like new messages or thread activity when the user is active on the site.
// use bullmq for scheduling digest emails and retrying failed notifications.

// Maintenance Alert Inform students about scheduled
// system maintenance.

// Exam Reminder
// Remind students about upcoming
// JAMB/WAEC exams and deadlines.

// Payment Due
// Notify students of pending
// subscription payments

// Feature Update
// Announce new features and
// platform improvements

// Performance Report
// Share weekly performance insights
// with students
