#[derive(Debug)]
pub(crate) struct CalendarContentTrackingInfo {
    pub cache_status: CacheStatus,
    pub body: String,
    pub etag: Option<String>,
    pub hash: Option<String>,
}

#[derive(Debug)]
pub(crate) enum CacheStatus {
    NotModify,
    Updated,
}
