use std::{sync::OnceLock, time::Duration};

use reqwest::{self, Client, StatusCode, header};

use crate::model::{CacheStatus, CalendarContentTrackingInfo};

static CLIENT: OnceLock<Client> = OnceLock::new();

pub fn client() -> &'static Client {
    CLIENT.get_or_init(|| {
        Client::builder()
            .connect_timeout(Duration::from_secs(5))
            .timeout(Duration::from_secs(30))
            .pool_max_idle_per_host(20)
            .build()
            .expect("Failed to build module client")
    })
}

pub(crate) async fn get_ics_from_url(
    url: &str,
    etag: Option<&str>,
) -> Result<CalendarContentTrackingInfo, ApiError> {
    let mut req_builder = client().get(url);
    if let Some(etag) = etag {
        req_builder = req_builder.header(header::ETAG, etag);
    }
    let resp = req_builder.send().await.map_err(ApiError::Reqwest)?;
    let resp = check_response_status(resp).await?;
    let etag = resp
        .headers()
        .get(header::ETAG)
        .and_then(|v| v.to_str().ok())
        .map(|s| s.to_owned());
    let cache_status = if resp.status() == StatusCode::NOT_MODIFIED {
        CacheStatus::NotModify
    } else {
        CacheStatus::Updated
    };
    let body = resp.text().await.map_err(ApiError::Reqwest)?;
    Ok(CalendarContentTrackingInfo {
        body,
        cache_status,
        etag,
        hash: None,
    })
}

pub async fn is_content_type_ics(url: &str) -> Result<bool, ApiError> {
    let resp = client().head(url).send().await.map_err(ApiError::Reqwest)?;
    let resp = check_response_status(resp).await?;
    if let Some(content_type_header) = resp.headers().get(header::CONTENT_TYPE) {
        if let Ok(content_type) = content_type_header.to_str() {
            let lowercased_content_type = content_type.to_lowercase();
            return Ok(vec!["text/calendar", "text/plain"]
                .iter()
                .any(|str| lowercased_content_type.contains(str)));
        }
    }
    Ok(false)
}

async fn check_response_status(resp: reqwest::Response) -> Result<reqwest::Response, ApiError> {
    if let Err(_) = resp.error_for_status_ref() {
        let status = resp.status().as_str().into();
        let body = match resp.text().await {
            Ok(str) if !str.is_empty() => Some(str),
            _ => None,
        };
        return Err(ApiError::HttpError { status, body });
    }
    Ok(resp)
}

#[derive(Debug)]
pub enum ApiError {
    Reqwest(reqwest::Error),
    HttpError {
        status: String,
        body: Option<String>,
    },
}

impl std::fmt::Display for ApiError {
    fn fmt(&self, formatter: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            ApiError::Reqwest(error) => write!(formatter, "Request error: {error}"),
            ApiError::HttpError { status, body } => {
                let body_content = body.clone().unwrap_or_default();
                write!(formatter, "Http failed. [status: {status}]: {body_content}")
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use std::assert_matches;

    use httpmock::MockServer;
    use httpmock::prelude::Method;
    use reqwest::StatusCode;

    use super::*;

    #[tokio::test]
    async fn check_response_return_api_error_when_status_403() {
        const MOCK_URL: &str = "/mock-url";
        let server = MockServer::start();
        let mock = server.mock(|when, then| {
            when.method(Method::GET);
            then.status(StatusCode::FORBIDDEN.as_u16());
        });
        let response = reqwest::get(server.url(MOCK_URL)).await.unwrap();

        let result = check_response_status(response).await;

        mock.assert_calls(1);
        assert!(result.is_err());
        let err = result.unwrap_err();
        assert_matches!(err, ApiError::HttpError { status, body } if status.eq("403") && body.is_none());
    }

    #[tokio::test]
    async fn check_response_return_the_response_when_status_200() {
        const MOCK_URL: &str = "/mock-url";
        let server = MockServer::start();
        let mock = server.mock(|when, then| {
            when.method(Method::GET);
            then.status(StatusCode::OK.as_u16());
        });
        let response = reqwest::get(server.url(MOCK_URL)).await.unwrap();

        let result = check_response_status(response).await;

        mock.assert_calls(1);
        assert!(result.is_ok());
    }

    #[tokio::test]
    async fn content_type_mismatches_is_not_ics_caledar() {
        const MOCK_URL: &str = "/mock-url";
        let server = MockServer::start();
        let mock = server.mock(|when, then| {
            when.method(Method::HEAD).path(MOCK_URL);
            then.header(header::CONTENT_TYPE.to_string(), "mock-content-type");
        });

        let result = is_content_type_ics(&server.url(MOCK_URL)).await.unwrap();

        mock.assert_calls(1);
        assert_eq!(result, false);
    }

    #[tokio::test]
    async fn content_type_matches_is_ics_caledar() {
        const MOCK_URL: &str = "/mock-url";
        let server = MockServer::start();
        let mock = server.mock(|when, then| {
            when.method(Method::HEAD).path(MOCK_URL);
            then.header(header::CONTENT_TYPE.to_string(), "text/calendar");
        });

        let result = is_content_type_ics(&server.url(MOCK_URL)).await.unwrap();

        mock.assert_calls(1);
        assert_eq!(result, true);
    }
}
