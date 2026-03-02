use std::sync::Mutex;
use std::time::Instant;

pub struct AppState {
    pub default_portion_ml: Mutex<u32>,
    pub daily_goal_ml: Mutex<u32>,
    pub consumed_ml: Mutex<u32>,
    pub reminder_interval_min: Mutex<u32>,
    pub active_hours_start: Mutex<u8>,
    pub active_hours_end: Mutex<u8>,
    pub sound_enabled: Mutex<bool>,
    pub pause_until: Mutex<Option<Instant>>,
    pub reminder_active: Mutex<bool>,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            default_portion_ml: Mutex::new(200),
            daily_goal_ml: Mutex::new(2000),
            consumed_ml: Mutex::new(0),
            reminder_interval_min: Mutex::new(30),
            active_hours_start: Mutex::new(8),
            active_hours_end: Mutex::new(20),
            sound_enabled: Mutex::new(true),
            pause_until: Mutex::new(None),
            reminder_active: Mutex::new(false),
        }
    }
}
