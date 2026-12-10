use std::{sync::OnceLock, time::Duration};

use reqwest::{self, Client, Error};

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

pub async fn get_ics_from_url(url: &str) -> Result<String, Error> {
    client().get(url).send().await?.text().await
}
