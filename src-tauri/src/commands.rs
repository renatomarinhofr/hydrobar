use crate::state::AppState;
use tauri::{Emitter, Manager, State};

#[tauri::command]
pub fn update_tray_title(app: tauri::AppHandle, percentage: u32) {
    if let Some(tray) = app.tray_by_id("main-tray") {
        let _ = tray.set_title(Some(&format!("{}%", percentage)));
    }
}

#[tauri::command]
pub fn sync_settings(
    state: State<AppState>,
    daily_goal_ml: u32,
    default_portion_ml: u32,
    reminder_interval_min: u32,
    active_hours_start: u8,
    active_hours_end: u8,
    sound_enabled: bool,
) {
    *state.daily_goal_ml.lock().unwrap() = daily_goal_ml;
    *state.default_portion_ml.lock().unwrap() = default_portion_ml;
    *state.reminder_interval_min.lock().unwrap() = reminder_interval_min;
    *state.active_hours_start.lock().unwrap() = active_hours_start;
    *state.active_hours_end.lock().unwrap() = active_hours_end;
    *state.sound_enabled.lock().unwrap() = sound_enabled;
}

#[tauri::command]
pub fn sync_hydration(state: State<AppState>, consumed_ml: u32) {
    *state.consumed_ml.lock().unwrap() = consumed_ml;
}

#[tauri::command]
pub fn pause_reminders(state: State<AppState>, duration_min: u32) {
    let until = std::time::Instant::now() + std::time::Duration::from_secs(duration_min as u64 * 60);
    *state.pause_until.lock().unwrap() = Some(until);
}

#[tauri::command]
pub fn resume_reminders(state: State<AppState>) {
    *state.pause_until.lock().unwrap() = None;
}

#[tauri::command]
pub fn start_reminder_loop(app: tauri::AppHandle, state: State<AppState>) {
    let mut active = state.reminder_active.lock().unwrap();
    if *active {
        return;
    }
    *active = true;
    drop(active);

    let app_handle = app.clone();
    std::thread::spawn(move || {
        reminder_loop(app_handle);
    });
}

fn reminder_loop(app: tauri::AppHandle) {
    loop {
        std::thread::sleep(std::time::Duration::from_secs(1));

        let state: State<AppState> = app.state();

        let interval_min = *state.reminder_interval_min.lock().unwrap();
        let active_start = *state.active_hours_start.lock().unwrap();
        let active_end = *state.active_hours_end.lock().unwrap();
        let consumed = *state.consumed_ml.lock().unwrap();
        let goal = *state.daily_goal_ml.lock().unwrap();
        let pause_until = *state.pause_until.lock().unwrap();

        // Check if paused
        if let Some(until) = pause_until {
            if std::time::Instant::now() < until {
                continue;
            } else {
                *state.pause_until.lock().unwrap() = None;
            }
        }

        // Check if within active hours
        let now = chrono::Local::now();
        let current_hour = now.hour() as u8;
        if current_hour < active_start || current_hour >= active_end {
            continue;
        }

        // Check if goal already met
        if consumed >= goal {
            continue;
        }

        // Sleep for the reminder interval, checking cancellation every second
        let interval_secs = interval_min as u64 * 60;
        let start = std::time::Instant::now();
        let mut should_fire = true;

        while start.elapsed().as_secs() < interval_secs {
            std::thread::sleep(std::time::Duration::from_secs(1));

            let state: State<AppState> = app.state();
            let pause = *state.pause_until.lock().unwrap();
            if let Some(until) = pause {
                if std::time::Instant::now() < until {
                    should_fire = false;
                    break;
                }
            }
        }

        if should_fire {
            let _ = app.emit("reminder-fire", ());
        }
    }
}

use chrono::Timelike;
