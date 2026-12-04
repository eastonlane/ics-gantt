pub fn safe_filename(name: &str) -> String {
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
