use ics_gantt_core::file_name::safe_filename;

#[test]
fn strips_path_characters_from_managed_file_names() {
    assert_eq!(safe_filename("../../my:calendar"), "_.._my_calendar.ics");
    assert_eq!(safe_filename("events.ICS"), "events.ICS");
}
