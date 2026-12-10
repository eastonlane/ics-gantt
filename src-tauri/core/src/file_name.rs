pub(crate) fn safe_filename(name: &str) -> String {
    let sanitized: String = name
        .chars()
        .map(|character| match character {
            '/' | '\\' | ':' | '*' | '?' | '"' | '<' | '>' | '|' => '_',
            other => other,
        })
        .collect();
    let trimmed = sanitized.trim().trim_matches('.').trim();
    if trimmed.is_empty() {
        "calendar.ics".to_owned()
    } else if trimmed.to_ascii_lowercase().ends_with(".ics") {
        trimmed.to_owned()
    } else {
        format!("{trimmed}.ics")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn strips_path_characters_from_managed_file_names() {
        assert_eq!(safe_filename("../../my:calendar"), "_.._my_calendar.ics");
        assert_eq!(safe_filename("events.ICS"), "events.ICS");
    }
}
