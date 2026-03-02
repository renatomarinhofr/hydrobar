mod commands;
mod state;

use state::AppState;
use tauri::{
    image::Image,
    menu::{MenuBuilder, MenuItemBuilder, SubmenuBuilder},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Emitter, Manager,
};

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_positioner::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .manage(AppState::default())
        .invoke_handler(tauri::generate_handler![
            commands::update_tray_title,
            commands::sync_settings,
            commands::sync_hydration,
            commands::pause_reminders,
            commands::resume_reminders,
            commands::start_reminder_loop,
        ])
        .setup(|app| {
            #[cfg(target_os = "macos")]
            app.set_activation_policy(tauri::ActivationPolicy::Accessory);

            let tray_icon = Image::from_path("icons/tray-icon.png")
                .unwrap_or_else(|_| app.default_window_icon().unwrap().clone());

            // Context menu
            let drink_now = MenuItemBuilder::with_id("drink-now", "Bebi agora").build(app)?;
            let pause_15 = MenuItemBuilder::with_id("pause-15", "15 minutos").build(app)?;
            let pause_30 = MenuItemBuilder::with_id("pause-30", "30 minutos").build(app)?;
            let pause_60 = MenuItemBuilder::with_id("pause-60", "1 hora").build(app)?;
            let pause_120 = MenuItemBuilder::with_id("pause-120", "2 horas").build(app)?;
            let pause_submenu = SubmenuBuilder::with_id(app, "pause-menu", "Pausar lembretes")
                .items(&[&pause_15, &pause_30, &pause_60, &pause_120])
                .build()?;
            let settings = MenuItemBuilder::with_id("open-settings", "Configurações").build(app)?;
            let quit = MenuItemBuilder::with_id("quit", "Quit").build(app)?;

            let menu = MenuBuilder::new(app)
                .items(&[&drink_now, &pause_submenu, &settings, &quit])
                .build()?;

            TrayIconBuilder::with_id("main-tray")
                .icon(tray_icon)
                .icon_as_template(true)
                .title("0%")
                .tooltip("HydroBar")
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| {
                    let id = event.id().as_ref();
                    match id {
                        "drink-now" => {
                            let _ = app.emit("drink-now-from-tray", ());
                        }
                        "pause-15" => {
                            let _ = app.emit("pause-reminders-from-tray", 15u32);
                        }
                        "pause-30" => {
                            let _ = app.emit("pause-reminders-from-tray", 30u32);
                        }
                        "pause-60" => {
                            let _ = app.emit("pause-reminders-from-tray", 60u32);
                        }
                        "pause-120" => {
                            let _ = app.emit("pause-reminders-from-tray", 120u32);
                        }
                        "open-settings" => {
                            let _ = app.emit("navigate-settings", ());
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    tauri_plugin_positioner::on_tray_event(tray.app_handle(), &event);

                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            if window.is_visible().unwrap_or(false) {
                                let _ = window.hide();
                            } else {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
